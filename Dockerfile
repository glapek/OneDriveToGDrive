# Multi-stage Dockerfile for OneDriveToGDrive

# Build frontend
FROM node:20-alpine AS build-frontend
WORKDIR /app
COPY package.json package-lock.json ./
COPY frontend ./frontend
RUN cd frontend && npm install && npm run build

# Final image
FROM node:20-alpine
WORKDIR /app
COPY --from=build-frontend /app/frontend/dist ./frontend/dist
COPY . .
RUN npm install --production
EXPOSE 3001
CMD ["node", "backend/index.js"]
