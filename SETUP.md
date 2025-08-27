# Setup Instructions - Spikerz Automation

## Stage-by-Stage Execution Guide

This guide walks through setting up and running the Spikerz automation assessment step by step.

## Stage 1: Initial Setup & Dependencies

### Prerequisites Check
```bash
# Verify Node.js version (18+ required)
node --version

# Verify npm version (9+ required)
npm --version

# Verify Docker (optional, for containerization)
docker --version
docker-compose --version
```

### Install Dependencies
```bash
# Install all project dependencies
npm install

# Verify TypeScript compilation
npm run type-check

# Verify linting passes
npm run lint
```

**Expected Output**: All dependencies installed successfully, no TypeScript errors, no linting issues.

## Stage 2: Configuration & Environment

### Environment Setup
```bash
# Copy environment template
cp .env.example .env

# Review and update .env file if needed
cat .env
```

### Build TypeScript
```bash
# Compile TypeScript to JavaScript
npm run build

# Verify build output
ls -la dist/
```

**Expected Output**: `dist/` directory created with compiled JavaScript files.

## Stage 3: Unit Tests Execution

### Run Unit Tests
```bash
# Execute all unit tests
npm run test:api

# Run with coverage
npm run test:api -- --coverage
```

**Expected Output**: All unit tests pass, coverage report generated.

## Stage 4: Cypress E2E Tests (Local)

### Open Cypress Interactive Mode
```bash
# Launch Cypress Test Runner
npm run test:open
```

**Manual Steps**:
1. Select E2E Testing
2. Choose browser (Chrome recommended)
3. Run `spikerz-youtube-integration.cy.ts`
4. Observe the automation workflow

### Run Cypress Headless Mode
```bash
# Execute tests in headless mode
npm run test

# Run specific test file
npm run test -- --spec "cypress/e2e/spikerz-youtube-integration.cy.ts"
```

**Expected Output**: Tests execute successfully, videos/screenshots captured in `cypress/` folders.

## Stage 5: API Server (Local)

### Start Development Server
```bash
# Start Express API server
npm run dev
```

### Test API Endpoints
```bash
# In a new terminal, test health endpoint
curl http://localhost:3000/health

# Test API documentation
curl http://localhost:3000/

# Trigger automation via API
curl -X POST http://localhost:3000/run-automation \
  -H "Content-Type: application/json" \
  -d '{
    "testSuite": "youtube-integration",
    "environment": "demo",
    "options": {
      "headless": true,
      "video": true,
      "screenshots": true
    }
  }'
```

**Expected Output**: API server starts on port 3000, health check returns "healthy", automation can be triggered via API.

## Stage 6: Docker Containerization

### Build Docker Image
```bash
# Build the Docker image
docker build -t spikerz-automation .

# Verify image was created
docker images | grep spikerz-automation
```

### Run Docker Container
```bash
# Start container with docker-compose
docker-compose up --build

# Or run container directly
docker run -p 3000:3000 spikerz-automation
```

### Test Containerized API
```bash
# Test health endpoint
curl http://localhost:3000/health

# Trigger automation in container
curl -X POST http://localhost:3000/run-automation \
  -H "Content-Type: application/json" \
  -d '{
    "testSuite": "youtube-integration",
    "environment": "demo",
    "options": {
      "headless": true,
      "video": true
    }
  }'
```

**Expected Output**: Container starts successfully, API endpoints accessible, automation runs within container.

## Stage 7: Video Demonstration

### Record Demo Video
1. **Start Screen Recording**
2. **Show Project Structure**: `tree -I node_modules`
3. **Run Docker Build**: `docker-compose up --build`
4. **Test API Health**: `curl http://localhost:3000/health`
5. **Trigger Automation**: Show API call and execution
6. **Show Results**: Display automation results and logs
7. **Stop Container**: `docker-compose down`

### Video Requirements
- **Unedited recording** showing complete workflow
- **Clear display** of commands and outputs
- **Demonstrate** both local and containerized execution
- **Show** API endpoints working
- **Duration**: 5-10 minutes recommended

## Troubleshooting Common Issues

### Issue: TypeScript Compilation Errors
```bash
# Check for type errors
npm run type-check

# Fix common issues
npm run lint:fix
```

### Issue: Cypress Installation Problems
```bash
# Clear Cypress cache
npx cypress cache clear

# Reinstall Cypress
npm uninstall cypress
npm install cypress
```

### Issue: Docker Build Failures
```bash
# Clean Docker cache
docker system prune -a

# Rebuild without cache
docker build --no-cache -t spikerz-automation .
```

### Issue: Port Already in Use
```bash
# Find process using port 3000
lsof -i :3000

# Kill process or change port in .env
export PORT=3001
```

## Verification Checklist

- [ ] All dependencies installed successfully
- [ ] TypeScript compiles without errors
- [ ] Unit tests pass with good coverage
- [ ] Cypress tests execute successfully (local)
- [ ] API server starts and responds to health checks
- [ ] Docker image builds successfully
- [ ] Containerized automation works via API
- [ ] Video demonstration recorded
- [ ] All files committed to Git repository

## Next Steps

After completing all stages:

1. **Code Review**: Ensure code quality and best practices
2. **Documentation**: Verify all documentation is complete
3. **Repository**: Push to GitHub with proper README
4. **Video Upload**: Upload demonstration video
5. **Submission**: Prepare final submission package

## Support

If you encounter issues during setup:

1. Check the main README.md for detailed documentation
2. Review error logs in `logs/` directory
3. Verify environment variables in `.env` file
4. Ensure all prerequisites are met
5. Check Docker daemon is running (for containerization)
