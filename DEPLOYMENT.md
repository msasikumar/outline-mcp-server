# Deployment Guide

This guide covers deploying your Outline MCP server in different environments.

## Table of Contents

1. [Local Development Deployment](#local-development-deployment)
2. [Docker Deployment](#docker-deployment)
3. [Integration with MCP Clients](#integration-with-mcp-clients)
4. [Production Considerations](#production-considerations)
5. [Monitoring and Maintenance](#monitoring-and-maintenance)

---

## Local Development Deployment

### Prerequisites

- Node.js 20+ installed
- npm or yarn
- Access to outline.sashi.online
- Outline API key

### Setup Steps

1. **Install Dependencies**:
```bash
cd /Users/Sashi/outline-mcp-server
npm install
```

2. **Set Environment Variables**:
```bash
export OUTLINE_URL=https://outline.sashi.online
export OUTLINE_API_KEY=your_api_key_here
```

Or create a `.env` file:
```bash
cp .env.example .env
# Edit .env with your values
```

3. **Build the Project**:
```bash
npm run build
```

4. **Run the Server**:
```bash
npm start
```

### Development Mode

For active development with auto-recompilation:

```bash
npm run dev
```

This runs TypeScript in watch mode, recompiling on file changes.

---

## Docker Deployment

### Using Docker Compose (Recommended)

#### 1. Setup Environment

```bash
cd /Users/Sashi/outline-mcp-server
cp .env.example .env
# Edit .env with your API key
```

#### 2. Build and Run

```bash
# Build the image
docker-compose build

# Start the server
docker-compose up -d

# View logs
docker-compose logs -f

# Stop the server
docker-compose down
```

### Using Docker Directly

#### 1. Build the Image

```bash
docker build -t outline-mcp-server /Users/Sashi/outline-mcp-server
```

#### 2. Run the Container

```bash
docker run -d \
  --name outline-mcp \
  --env-file /Users/Sashi/outline-mcp-server/.env \
  -i \
  outline-mcp-server
```

#### 3. View Logs

```bash
docker logs -f outline-mcp
```

#### 4. Stop and Remove

```bash
docker stop outline-mcp
docker rm outline-mcp
```

### Docker Environment Variables

Pass environment variables at runtime:

```bash
docker run -d \
  --name outline-mcp \
  -e OUTLINE_URL=https://outline.sashi.online \
  -e OUTLINE_API_KEY=your_key \
  -i \
  outline-mcp-server
```

---

## Integration with MCP Clients

### Claude Desktop Integration

#### macOS

1. **Locate Config File**:
```bash
~/Library/Application Support/Claude/claude_desktop_config.json
```

2. **Add Configuration**:
```json
{
  "mcpServers": {
    "outline": {
      "command": "docker",
      "args": [
        "run",
        "--rm",
        "-i",
        "--env-file",
        "/Users/Sashi/outline-mcp-server/.env",
        "outline-mcp-server"
      ]
    }
  }
}
```

3. **Restart Claude Desktop**

#### Alternative: Using Node Directly

If you prefer not to use Docker:

```json
{
  "mcpServers": {
    "outline": {
      "command": "node",
      "args": ["/Users/Sashi/outline-mcp-server/dist/index.js"],
      "env": {
        "OUTLINE_URL": "https://outline.sashi.online",
        "OUTLINE_API_KEY": "your_api_key_here"
      }
    }
  }
}
```

#### Windows

1. **Config Location**:
```
%APPDATA%\Claude\claude_desktop_config.json
```

2. **Configuration** (adjust paths):
```json
{
  "mcpServers": {
    "outline": {
      "command": "docker",
      "args": [
        "run",
        "--rm",
        "-i",
        "--env-file",
        "C:\\Users\\YourUser\\outline-mcp-server\\.env",
        "outline-mcp-server"
      ]
    }
  }
}
```

#### Linux

1. **Config Location**:
```bash
~/.config/Claude/claude_desktop_config.json
```

2. **Configuration**:
```json
{
  "mcpServers": {
    "outline": {
      "command": "docker",
      "args": [
        "run",
        "--rm",
        "-i",
        "--env-file",
        "/home/yourusername/outline-mcp-server/.env",
        "outline-mcp-server"
      ]
    }
  }
}
```

### Other MCP Clients

For other MCP-compatible clients, configure them to run:

```bash
docker run --rm -i --env-file /path/to/.env outline-mcp-server
```

The server communicates via stdio (standard input/output).

---

## Production Considerations

### Security Best Practices

#### 1. API Key Management

**Don't**:
- Commit `.env` files to git
- Share API keys in plain text
- Use same API key across environments

**Do**:
- Use environment-specific API keys
- Rotate keys regularly
- Use secrets management (Docker secrets, vault, etc.)

#### 2. Docker Secrets (Production)

For production Docker deployments:

```bash
# Create a secret
echo "your_api_key" | docker secret create outline_api_key -

# Use in docker-compose.yml
version: '3.8'
services:
  outline-mcp:
    image: outline-mcp-server
    secrets:
      - outline_api_key
    environment:
      - OUTLINE_URL=https://outline.sashi.online
      - OUTLINE_API_KEY_FILE=/run/secrets/outline_api_key

secrets:
  outline_api_key:
    external: true
```

Update `src/index.ts` to read from file if `OUTLINE_API_KEY_FILE` is set.

#### 3. Network Security

- Run in isolated Docker network
- Use HTTPS for all API calls (already configured)
- Consider using a reverse proxy
- Implement rate limiting if exposing externally

### Performance Optimization

#### 1. Docker Image Size

Optimize the Dockerfile:

```dockerfile
# Multi-stage build
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json tsconfig.json ./
RUN npm ci --only=production
COPY src ./src
RUN npm run build

FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY package.json ./
ENV NODE_ENV=production
CMD ["node", "dist/index.js"]
```

#### 2. Resource Limits

Add resource limits to `docker-compose.yml`:

```yaml
services:
  outline-mcp:
    build: .
    deploy:
      resources:
        limits:
          cpus: '0.5'
          memory: 512M
        reservations:
          cpus: '0.25'
          memory: 256M
```

#### 3. Caching

The MCP SDK handles some caching, but consider:
- Caching collection IDs
- Implementing request deduplication
- Adding response caching for frequently accessed documents

### High Availability

For production deployments requiring HA:

1. **Multiple Instances**: Run multiple containers
2. **Load Balancing**: If exposing via HTTP (requires modification)
3. **Health Checks**: Implement health check endpoints
4. **Auto-restart**: Use Docker restart policies

```yaml
services:
  outline-mcp:
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "node", "-e", "console.log('ok')"]
      interval: 30s
      timeout: 10s
      retries: 3
```

---

## Monitoring and Maintenance

### Logging

#### View Docker Logs

```bash
# Follow logs
docker-compose logs -f

# Last 100 lines
docker-compose logs --tail=100

# Specific time range
docker-compose logs --since 2024-01-20T10:00:00
```

#### Log to File

Update `docker-compose.yml`:

```yaml
services:
  outline-mcp:
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"
```

### Monitoring

#### Basic Health Check

Create a simple monitoring script:

```bash
#!/bin/bash
# monitor.sh

if docker ps | grep -q outline-mcp-server; then
    echo "✓ Server is running"
else
    echo "✗ Server is down"
    # Send alert or restart
    docker-compose up -d
fi
```

Run via cron:
```bash
# Add to crontab
*/5 * * * * /path/to/monitor.sh
```

#### Advanced Monitoring

For production environments, consider:
- Prometheus + Grafana for metrics
- ELK stack for log aggregation
- Sentry for error tracking

### Maintenance Tasks

#### Regular Updates

```bash
# Update dependencies
cd /Users/Sashi/outline-mcp-server
npm update

# Rebuild Docker image
docker-compose build --no-cache

# Restart with new image
docker-compose up -d
```

#### Backup Configuration

```bash
# Backup .env file (securely!)
cp .env .env.backup
chmod 600 .env.backup

# Or use encryption
gpg -c .env
```

#### Rotate API Keys

1. Generate new API key in Outline
2. Update `.env` file
3. Restart server:
   ```bash
   docker-compose down
   docker-compose up -d
   ```

#### Clean Up Old Images

```bash
# Remove unused Docker images
docker image prune -a

# Remove old outline-mcp images
docker images | grep outline-mcp | awk '{print $3}' | xargs docker rmi
```

---

## Troubleshooting Deployments

### Server Won't Start

**Check Docker**:
```bash
docker ps -a
docker logs outline-mcp-server
```

**Check Environment**:
```bash
docker exec outline-mcp-server env | grep OUTLINE
```

### High Memory Usage

```bash
# Check resource usage
docker stats outline-mcp-server

# Restart if needed
docker-compose restart
```

### Connection Issues

```bash
# Test from container
docker exec -it outline-mcp-server sh
wget -O- https://outline.sashi.online

# Check DNS
docker exec outline-mcp-server nslookup outline.sashi.online
```

### Update Issues

```bash
# Force rebuild
docker-compose build --no-cache --pull

# Clean restart
docker-compose down
docker system prune -f
docker-compose up -d
```

---

## Deployment Checklist

Before going to production:

### Security
- [ ] API keys stored securely
- [ ] `.env` file not in version control
- [ ] Network security configured
- [ ] HTTPS enforced
- [ ] Regular key rotation planned

### Performance
- [ ] Resource limits set
- [ ] Logging configured
- [ ] Monitoring in place
- [ ] Image optimized

### Reliability
- [ ] Auto-restart enabled
- [ ] Health checks configured
- [ ] Backup strategy defined
- [ ] Update procedure documented

### Documentation
- [ ] Deployment process documented
- [ ] Troubleshooting guide created
- [ ] Team trained
- [ ] Support contacts defined

---

## Next Steps

After successful deployment:

1. Monitor logs for the first 24 hours
2. Test all functionality in production
3. Document any custom configurations
4. Set up regular maintenance schedule
5. Plan for scaling if needed

## Support Resources

- Outline API: https://www.getoutline.com/developers
- MCP Documentation: https://modelcontextprotocol.io
- Docker Documentation: https://docs.docker.com

Happy deploying! 🚀
