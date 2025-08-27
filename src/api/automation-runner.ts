/**
 * Automation Runner for Cypress Tests
 * Manages test execution, results, and process lifecycle
 */

import { spawn, ChildProcess } from 'child_process';
import { v4 as uuidv4 } from 'uuid';
import { promises as fs } from 'fs';
import path from 'path';
import { AutomationRequest, AutomationResponse, TestResult, TestStatus } from '@/types';
import { logger } from '@/utils/logger';

/**
 * Execution tracking interface
 */
interface ExecutionRecord {
  id: string;
  request: AutomationRequest;
  response: AutomationResponse;
  process?: ChildProcess;
  status: 'running' | 'completed' | 'failed' | 'stopped';
  createdAt: Date;
  completedAt?: Date;
}

/**
 * Automation runner implementation with process management
 */
export class AutomationRunner {
  private executions: Map<string, ExecutionRecord> = new Map();
  private readonly maxConcurrentExecutions = 3;
  private readonly resultsDirectory = path.join(process.cwd(), 'automation-results');

  constructor() {
    this.ensureResultsDirectory();
  }

  /**
   * Check if automation runner is healthy
   */
  public isHealthy(): boolean {
    const runningExecutions = Array.from(this.executions.values())
      .filter(exec => exec.status === 'running');
    
    return runningExecutions.length < this.maxConcurrentExecutions;
  }

  /**
   * Run automation with specified request
   */
  public async runAutomation(request: AutomationRequest): Promise<AutomationResponse> {
    const executionId = uuidv4();
    const startTime = new Date();

    logger.info('Starting automation execution', { executionId, request });

    // Check concurrent execution limit
    const runningCount = Array.from(this.executions.values())
      .filter(exec => exec.status === 'running').length;

    if (runningCount >= this.maxConcurrentExecutions) {
      throw new Error(`Maximum concurrent executions (${this.maxConcurrentExecutions}) reached`);
    }

    // Create initial response
    const response: AutomationResponse = {
      success: false,
      executionId,
      startTime,
    };

    // Create execution record
    const execution: ExecutionRecord = {
      id: executionId,
      request,
      response,
      status: 'running',
      createdAt: startTime,
    };

    this.executions.set(executionId, execution);

    try {
      // Start Cypress execution
      const cypressProcess = await this.startCypressExecution(request, executionId);
      execution.process = cypressProcess;

      // Handle process completion
      cypressProcess.on('close', async (code) => {
        await this.handleExecutionCompletion(executionId, code);
      });

      cypressProcess.on('error', (error) => {
        logger.error('Cypress process error', { executionId, error: error.message });
        this.handleExecutionError(executionId, error);
      });

      // Return immediate response
      response.success = true;
      execution.response = response;

      return response;
    } catch (error) {
      logger.error('Failed to start automation', { executionId, error });
      execution.status = 'failed';
      execution.response.error = error instanceof Error ? error.message : 'Unknown error';
      execution.completedAt = new Date();
      
      throw error;
    }
  }

  /**
   * Get automation results by execution ID
   */
  public async getResults(executionId: string): Promise<AutomationResponse | null> {
    const execution = this.executions.get(executionId);
    
    if (!execution) {
      return null;
    }

    // If execution is still running, return current status
    if (execution.status === 'running') {
      return {
        ...execution.response,
        endTime: undefined,
        results: undefined,
      };
    }

    // Load results from file system if completed
    if (execution.status === 'completed') {
      try {
        const resultsPath = path.join(this.resultsDirectory, `${executionId}.json`);
        const resultsData = await fs.readFile(resultsPath, 'utf-8');
        const results = JSON.parse(resultsData);
        
        execution.response.results = results;
        execution.response.endTime = execution.completedAt;
      } catch (error) {
        logger.warn('Failed to load results file', { executionId, error });
      }
    }

    return execution.response;
  }

  /**
   * List recent executions
   */
  public async listExecutions(): Promise<ExecutionRecord[]> {
    const executions = Array.from(this.executions.values())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, 50); // Return last 50 executions

    return executions.map(exec => ({
      ...exec,
      process: undefined, // Don't expose process object
    }));
  }

  /**
   * Stop running automation
   */
  public async stopAutomation(executionId: string): Promise<boolean> {
    const execution = this.executions.get(executionId);
    
    if (!execution || execution.status !== 'running') {
      return false;
    }

    logger.info('Stopping automation execution', { executionId });

    if (execution.process) {
      execution.process.kill('SIGTERM');
      
      // Force kill after timeout
      setTimeout(() => {
        if (execution.process && !execution.process.killed) {
          execution.process.kill('SIGKILL');
        }
      }, 10000);
    }

    execution.status = 'stopped';
    execution.completedAt = new Date();
    execution.response.endTime = execution.completedAt;
    execution.response.error = 'Execution stopped by user';

    return true;
  }

  /**
   * Start Cypress execution process
   */
  private async startCypressExecution(
    request: AutomationRequest, 
    executionId: string
  ): Promise<ChildProcess> {
    const cypressArgs = this.buildCypressArgs(request, executionId);
    
    logger.info('Starting Cypress process', { executionId, args: cypressArgs });

    const cypressProcess = spawn('npx', ['cypress', 'run', ...cypressArgs], {
      cwd: process.cwd(),
      env: {
        ...process.env,
        CYPRESS_EXECUTION_ID: executionId,
        CYPRESS_ENVIRONMENT: request.environment || 'demo',
      },
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    // Log process output
    cypressProcess.stdout?.on('data', (data) => {
      logger.debug(`Cypress stdout [${executionId}]`, { output: data.toString() });
    });

    cypressProcess.stderr?.on('data', (data) => {
      logger.warn(`Cypress stderr [${executionId}]`, { output: data.toString() });
    });

    return cypressProcess;
  }

  /**
   * Build Cypress command arguments
   */
  private buildCypressArgs(request: AutomationRequest, executionId: string): string[] {
    const args: string[] = [];

    // Specify test suite
    if (request.testSuite) {
      args.push('--spec', `cypress/e2e/${request.testSuite}*.cy.ts`);
    }

    // Environment configuration
    if (request.environment) {
      args.push('--env', `ENVIRONMENT=${request.environment}`);
    }

    // Options
    if (request.options) {
      if (request.options.headless === false) {
        args.push('--headed');
      }
      
      if (request.options.video === false) {
        args.push('--config', 'video=false');
      }
      
      if (request.options.screenshots === false) {
        args.push('--config', 'screenshotOnRunFailure=false');
      }
    }

    // Results output
    args.push('--reporter', 'json');
    args.push('--reporter-options', `outputFile=${this.resultsDirectory}/${executionId}.json`);

    return args;
  }

  /**
   * Handle execution completion
   */
  private async handleExecutionCompletion(executionId: string, exitCode: number | null): Promise<void> {
    const execution = this.executions.get(executionId);
    
    if (!execution) {
      logger.error('Execution not found for completion handling', { executionId });
      return;
    }

    logger.info('Automation execution completed', { executionId, exitCode });

    execution.completedAt = new Date();
    execution.response.endTime = execution.completedAt;

    if (exitCode === 0) {
      execution.status = 'completed';
      execution.response.success = true;
    } else {
      execution.status = 'failed';
      execution.response.success = false;
      execution.response.error = `Cypress exited with code ${exitCode}`;
    }

    // Parse and store results
    try {
      await this.parseAndStoreResults(executionId);
    } catch (error) {
      logger.error('Failed to parse results', { executionId, error });
    }
  }

  /**
   * Handle execution error
   */
  private handleExecutionError(executionId: string, error: Error): void {
    const execution = this.executions.get(executionId);
    
    if (!execution) {
      return;
    }

    execution.status = 'failed';
    execution.completedAt = new Date();
    execution.response.endTime = execution.completedAt;
    execution.response.success = false;
    execution.response.error = error.message;
  }

  /**
   * Parse and store test results
   */
  private async parseAndStoreResults(executionId: string): Promise<void> {
    try {
      const resultsPath = path.join(this.resultsDirectory, `${executionId}.json`);
      const resultsData = await fs.readFile(resultsPath, 'utf-8');
      const cypressResults = JSON.parse(resultsData);

      // Convert Cypress results to our format
      const testResults: TestResult[] = cypressResults.tests?.map((test: any) => ({
        testName: test.title.join(' > '),
        status: test.state as TestStatus,
        duration: test.duration || 0,
        error: test.err ? {
          message: test.err.message,
          stack: test.err.stack,
        } : undefined,
        screenshots: test.screenshots || [],
        logs: [], // Would be populated from actual logs
      })) || [];

      const execution = this.executions.get(executionId);
      if (execution) {
        execution.response.results = testResults;
      }

      logger.info('Results parsed and stored', { 
        executionId, 
        testCount: testResults.length,
        passed: testResults.filter(t => t.status === 'passed').length,
        failed: testResults.filter(t => t.status === 'failed').length,
      });
    } catch (error) {
      logger.error('Failed to parse results', { executionId, error });
    }
  }

  /**
   * Ensure results directory exists
   */
  private async ensureResultsDirectory(): Promise<void> {
    try {
      await fs.mkdir(this.resultsDirectory, { recursive: true });
    } catch (error) {
      logger.error('Failed to create results directory', { error });
    }
  }
}
