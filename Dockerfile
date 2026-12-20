# Use lightweight official Node.js 22 LTS Alpine image
FROM node:22-alpine

# Set working directory
WORKDIR /app

# Copy package descriptors
COPY package*.json ./

# Copy application source code
COPY . .

# Set default environment variables (Cloud Run automatically injects PORT=8080)
ENV NODE_ENV=production
ENV PORT=8080

# Expose container port
EXPOSE 8080

# Start server directly without root privileges
USER node

CMD ["node", "server.js"]
