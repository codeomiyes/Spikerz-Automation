# Multi-stage Dockerfile for Spikerz Automation
# Optimized for production deployment with security best practices

# Stage 1: Build stage
FROM node:18-alpine AS builder

# Set working directory
WORKDIR /app

# Install system dependencies for Cypress
RUN apk add --no-cache \
    python3 \
    make \
    g++ \
    git

# Copy package files
COPY package*.json ./
COPY tsconfig.json ./

# Install dependencies
RUN npm ci --only=production && npm cache clean --force

# Copy source code
COPY src/ ./src/
COPY cypress/ ./cypress/
COPY cypress.config.ts ./

# Build TypeScript
RUN npm run build

# Stage 2: Cypress dependencies
FROM cypress/included:13.6.0 AS cypress-base

# Install additional system dependencies
RUN apt-get update && apt-get install -y \
    curl \
    wget \
    gnupg \
    && rm -rf /var/lib/apt/lists/*

# Stage 3: Production stage
FROM cypress-base AS production

# Create non-root user for security
RUN groupadd -r automation && useradd -r -g automation automation

# Set working directory
WORKDIR /app

# Copy built application from builder stage
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/cypress ./cypress
COPY --from=builder /app/cypress.config.ts ./

# Copy additional configuration files
COPY .eslintrc.js ./
COPY .prettierrc ./

# Create directories for automation results and logs
RUN mkdir -p /app/automation-results /app/logs /app/cypress/videos /app/cypress/screenshots

# Set proper permissions
RUN chown -R automation:automation /app

# Switch to non-root user
USER automation

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
    CMD curl -f http://localhost:3000/health || exit 1

# Environment variables
ENV NODE_ENV=production
ENV PORT=3000
ENV CYPRESS_CACHE_FOLDER=/app/.cypress
ENV DISPLAY=:99

# Start command
CMD ["node", "dist/api/server.js"]

# Labels for metadata
LABEL maintainer="Senior QA Engineer"
LABEL description="Spikerz Automation - Cypress E2E Testing Container"
LABEL version="1.0.0"
