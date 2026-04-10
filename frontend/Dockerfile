# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies with retry
RUN npm install --legacy-peer-deps || npm install --legacy-peer-deps

# Copy source
COPY . .

# Build application
RUN npm run build

# Production stage - using nginx to serve
FROM nginx:alpine

# Copy nginx config
RUN mkdir -p /etc/nginx/conf.d
RUN echo 'server { \
  listen 3000; \
  location / { \
    root /usr/share/nginx/html; \
    index index.html; \
    try_files $uri $uri/ /index.html; \
  } \
}' > /etc/nginx/conf.d/default.conf

# Copy built app from builder
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 3000

CMD ["nginx", "-g", "daemon off;"]
