FROM node:22.12-alpine AS pruner
WORKDIR /app
COPY . .
RUN npx turbo prune --scope=fulfillment-worker --docker

FROM node:22.12-alpine AS builder
WORKDIR /app
COPY --from=pruner /app/out/json/ ./
RUN npm ci
COPY --from=pruner /app/out/full/ ./
RUN npm run -w common build
RUN npm run -w fulfillment-worker build

FROM node:22.12-alpine AS runner
WORKDIR /app
COPY --from=builder /app /app
WORKDIR /app/fulfillment-worker
CMD ["npm", "run", "dev"]
