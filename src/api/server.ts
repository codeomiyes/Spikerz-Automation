/**
 * Express API Server for Spikerz Automation
 * Provides HTTP endpoints to trigger automation via Docker container
 */

import express, { Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { config } from 'dotenv';
import { AutomationRequest, AutomationResponse, HealthCheckResponse } from '@/types';
import { AutomationRunner } from './automation-runner';
import { logger } from '@/utils/logger';

// Load environment variables
config();

/**
 * Express application setup with security and middleware
 */
class ApiServer {
  private app: express.Application;
  private automationRunner: AutomationRunner;
  private readonly port: number;

  constructor() {
    this.app = express();
    this.automationRunner = new AutomationRunner();
    this.port = parseInt(process.env.PORT || '3000', 10);
    
    this.setupMiddleware();
    this.setupRoutes();
    this.setupErrorHandling();
  }

  /**
   * Setup Express middleware
   */
  private setupMiddleware(): void {
    // Security middleware
    this.app.use(helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'"],
          imgSrc: ["'self'", "data:", "https:"],
        },
      },
    }));

    // CORS configuration
    this.app.use(cors({
      origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
      credentials: true,
    }));

    // Body parsing middleware
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));

    // Request logging middleware
    this.app.use((req: Request, res: Response, next: NextFunction) => {
      logger.info(`${req.method} ${req.path}`, {
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        timestamp: new Date().toISOString(),
      });
      next();
    });
  }

  /**
   * Setup API routes
   */
  private setupRoutes(): void {
    // Health check endpoint
    this.app.get('/health', this.handleHealthCheck.bind(this));

    // Main automation endpoint
    this.app.post('/run-automation', this.handleRunAutomation.bind(this));

    // Get automation results
    this.app.get('/results/:executionId', this.handleGetResults.bind(this));

    // List recent executions
    this.app.get('/executions', this.handleListExecutions.bind(this));

    // Stop running automation
    this.app.post('/stop/:executionId', this.handleStopAutomation.bind(this));

    // API documentation
    this.app.get('/', this.handleApiDocumentation.bind(this));

    // 404 handler
    this.app.use('*', (req: Request, res: Response) => {
      res.status(404).json({
        error: 'Endpoint not found',
        message: `${req.method} ${req.originalUrl} is not a valid endpoint`,
        availableEndpoints: [
          'GET /health',
          'POST /run-automation',
          'GET /results/:executionId',
          'GET /executions',
          'POST /stop/:executionId',
        ],
      });
    });
  }

  /**
   * Setup error handling middleware
   */
  private setupErrorHandling(): void {
    this.app.use((error: Error, req: Request, res: Response, next: NextFunction) => {
      logger.error('Unhandled error in API', {
        error: error.message,
        stack: error.stack,
        path: req.path,
        method: req.method,
      });

      res.status(500).json({
        error: 'Internal server error',
        message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong',
        timestamp: new Date().toISOString(),
      });
    });
  }

  /**
   * Health check endpoint handler
   */
  private async handleHealthCheck(req: Request, res: Response): Promise<void> {
    try {
      const healthResponse: HealthCheckResponse = {
        status: 'healthy',
        timestamp: new Date(),
        version: process.env.npm_package_version || '1.0.0',
        dependencies: [
          {
            name: 'cypress',
            status: 'up',
            responseTime: 0, // Could implement actual health checks
          },
          {
            name: 'automation-runner',
            status: this.automationRunner.isHealthy() ? 'up' : 'down',
          },
        ],
      };

      res.json(healthResponse);
    } catch (error) {
      logger.error('Health check failed', { error });
      res.status(503).json({
        status: 'unhealthy',
        timestamp: new Date(),
        error: 'Health check failed',
      });
    }
  }

  /**
   * Run automation endpoint handler
   */
  private async handleRunAutomation(req: Request, res: Response): Promise<void> {
    try {
      const automationRequest: AutomationRequest = req.body;
      
      logger.info('Automation request received', { request: automationRequest });

      // Validate request
      this.validateAutomationRequest(automationRequest);

      // Start automation
      const response = await this.automationRunner.runAutomation(automationRequest);

      res.json(response);
    } catch (error) {
      logger.error('Automation request failed', { error });
      res.status(400).json({
        error: 'Automation request failed',
        message: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Get automation results endpoint handler
   */
  private async handleGetResults(req: Request, res: Response): Promise<void> {
    try {
      const { executionId } = req.params;
      const results = await this.automationRunner.getResults(executionId);

      if (!results) {
        res.status(404).json({
          error: 'Results not found',
          message: `No results found for execution ID: ${executionId}`,
        });
        return;
      }

      res.json(results);
    } catch (error) {
      logger.error('Failed to get results', { error, executionId: req.params.executionId });
      res.status(500).json({
        error: 'Failed to get results',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  /**
   * List executions endpoint handler
   */
  private async handleListExecutions(req: Request, res: Response): Promise<void> {
    try {
      const executions = await this.automationRunner.listExecutions();
      res.json({ executions });
    } catch (error) {
      logger.error('Failed to list executions', { error });
      res.status(500).json({
        error: 'Failed to list executions',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  /**
   * Stop automation endpoint handler
   */
  private async handleStopAutomation(req: Request, res: Response): Promise<void> {
    try {
      const { executionId } = req.params;
      const stopped = await this.automationRunner.stopAutomation(executionId);

      if (!stopped) {
        res.status(404).json({
          error: 'Execution not found',
          message: `No running execution found for ID: ${executionId}`,
        });
        return;
      }

      res.json({
        success: true,
        message: `Automation ${executionId} stopped successfully`,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      logger.error('Failed to stop automation', { error, executionId: req.params.executionId });
      res.status(500).json({
        error: 'Failed to stop automation',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  /**
   * API documentation endpoint handler
   */
  private handleApiDocumentation(req: Request, res: Response): void {
    const documentation = {
      name: 'Spikerz Automation API',
      version: '1.0.0',
      description: 'HTTP API for triggering Cypress automation tests',
      endpoints: {
        'GET /health': 'Check API health status',
        'POST /run-automation': 'Trigger automation execution',
        'GET /results/:executionId': 'Get automation results',
        'GET /executions': 'List recent executions',
        'POST /stop/:executionId': 'Stop running automation',
      },
      examples: {
        runAutomation: {
          url: '/run-automation',
          method: 'POST',
          body: {
            testSuite: 'youtube-integration',
            environment: 'demo',
            options: {
              headless: true,
              video: true,
              screenshots: true,
            },
          },
        },
      },
    };

    res.json(documentation);
  }

  /**
   * Validate automation request
   */
  private validateAutomationRequest(request: AutomationRequest): void {
    // Add validation logic here
    if (request.environment && !['demo', 'staging'].includes(request.environment)) {
      throw new Error(`Invalid environment: ${request.environment}`);
    }
  }

  /**
   * Start the server
   */
  public start(): void {
    this.app.listen(this.port, '0.0.0.0', () => {
      logger.info(`Spikerz Automation API server started`, {
        port: this.port,
        environment: process.env.NODE_ENV || 'development',
        timestamp: new Date().toISOString(),
      });
    });
  }
}

// Start server if this file is run directly
if (require.main === module) {
  const server = new ApiServer();
  server.start();
}

export { ApiServer };
