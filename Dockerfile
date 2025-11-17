FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY tsconfig.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY src ./src

# Build TypeScript
RUN npm run build

# Set environment variables (will be overridden by docker-compose or runtime)
ENV OUTLINE_URL=https://outline.sashi.online
ENV NODE_ENV=production

# Run the MCP server
CMD ["node", "dist/index.js"]
