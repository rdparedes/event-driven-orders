FROM node:22.12-alpine
WORKDIR /app

# Copy common first to leverage cache
COPY common /app/common
WORKDIR /app/common
RUN npm install
RUN npm run build

# Copy backend-api
COPY backend-api /app/backend-api
WORKDIR /app/backend-api
RUN npm install
# We don't necessarily need to build if we run dev, but good for production check
RUN npm run build

EXPOSE 3000
CMD ["npm", "run", "dev"]
