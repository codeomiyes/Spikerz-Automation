/**
 * Unit tests for AutomationRunner
 */

import { AutomationRunner } from '../automation-runner';
import { testUtils } from '../../test-setup';
import { spawn } from 'child_process';

// Mock child_process
jest.mock('child_process');
const mockSpawn = spawn as jest.MockedFunction<typeof spawn>;

// Mock fs promises
jest.mock('fs', () => ({
  promises: {
    mkdir: jest.fn().mockResolvedValue(undefined),
    readFile: jest.fn(),
    writeFile: jest.fn(),
  },
}));

describe('AutomationRunner', () => {
  let automationRunner: AutomationRunner;
  let mockProcess: any;

  beforeEach(() => {
    automationRunner = new AutomationRunner();
    
    mockProcess = {
      ...testUtils.createMockCypressProcess(),
      pid: 12345,
    };
    
    mockSpawn.mockReturnValue(mockProcess as any);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('isHealthy', () => {
    it('should return true when no executions are running', () => {
      expect(automationRunner.isHealthy()).toBe(true);
    });

    it('should return true when running executions are below limit', async () => {
      const request = testUtils.createMockAutomationRequest();
      
      // Start one execution
      await automationRunner.runAutomation(request);
      
      expect(automationRunner.isHealthy()).toBe(true);
    });
  });

  describe('runAutomation', () => {
    it('should start automation and return response', async () => {
      const request = testUtils.createMockAutomationRequest();
      
      const response = await automationRunner.runAutomation(request);
      
      expect(response.success).toBe(true);
      expect(response.executionId).toBeDefined();
      expect(response.startTime).toBeInstanceOf(Date);
      expect(mockSpawn).toHaveBeenCalledWith(
        'npx',
        expect.arrayContaining(['cypress', 'run']),
        expect.any(Object)
      );
    });

    it('should reject when maximum concurrent executions reached', async () => {
      const request = testUtils.createMockAutomationRequest();
      
      // Start multiple executions to reach limit
      const promises = Array(4).fill(null).map(() => 
        automationRunner.runAutomation(request)
      );
      
      // First 3 should succeed, 4th should fail
      const results = await Promise.allSettled(promises);
      
      expect(results[3].status).toBe('rejected');
      if (results[3].status === 'rejected') {
        expect(results[3].reason.message).toContain('Maximum concurrent executions');
      }
    });

    it('should handle process spawn errors', async () => {
      const request = testUtils.createMockAutomationRequest();
      const error = new Error('Spawn failed');
      
      mockSpawn.mockImplementation(() => {
        throw error;
      });
      
      await expect(automationRunner.runAutomation(request)).rejects.toThrow('Spawn failed');
    });
  });

  describe('getResults', () => {
    it('should return null for non-existent execution', async () => {
      const results = await automationRunner.getResults('non-existent-id');
      
      expect(results).toBeNull();
    });

    it('should return running status for active execution', async () => {
      const request = testUtils.createMockAutomationRequest();
      const response = await automationRunner.runAutomation(request);
      
      const results = await automationRunner.getResults(response.executionId);
      
      expect(results).toBeDefined();
      expect(results?.endTime).toBeUndefined();
    });
  });

  describe('stopAutomation', () => {
    it('should return false for non-existent execution', async () => {
      const stopped = await automationRunner.stopAutomation('non-existent-id');
      
      expect(stopped).toBe(false);
    });

    it('should stop running execution', async () => {
      const request = testUtils.createMockAutomationRequest();
      const response = await automationRunner.runAutomation(request);
      
      const stopped = await automationRunner.stopAutomation(response.executionId);
      
      expect(stopped).toBe(true);
      expect(mockProcess.kill).toHaveBeenCalledWith('SIGTERM');
    });
  });

  describe('listExecutions', () => {
    it('should return empty array when no executions', async () => {
      const executions = await automationRunner.listExecutions();
      
      expect(executions).toEqual([]);
    });

    it('should return executions sorted by creation time', async () => {
      const request = testUtils.createMockAutomationRequest();
      
      // Create multiple executions
      await automationRunner.runAutomation(request);
      await testUtils.waitFor(10); // Small delay
      await automationRunner.runAutomation(request);
      
      const executions = await automationRunner.listExecutions();
      
      expect(executions).toHaveLength(2);
      expect(executions[0].createdAt.getTime()).toBeGreaterThan(
        executions[1].createdAt.getTime()
      );
    });
  });
});
