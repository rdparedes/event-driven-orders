FROM node:22.12-alpine
WORKDIR /app

# Copy common first
COPY common /app/common
WORKDIR /app/common
RUN npm install
RUN npm run build

# Copy fulfillment-worker
COPY fulfillment-worker /app/fulfillment-worker
WORKDIR /app/fulfillment-worker
RUN npm install
RUN npm run build

CMD ["npm", "run", "dev"]
