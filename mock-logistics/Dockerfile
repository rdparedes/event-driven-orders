FROM node:22.12-alpine AS pruner
WORKDIR /app
COPY . .
RUN npx turbo prune --scope=mock-logistics --docker

FROM node:22.12-alpine AS builder
WORKDIR /app
COPY --from=pruner /app/out/json/ ./
RUN npm ci
COPY --from=pruner /app/out/full/ ./
RUN npm run -w mock-logistics build

FROM node:22.12-alpine AS runner
WORKDIR /app
COPY --from=builder /app /app
WORKDIR /app/mock-logistics
EXPOSE 3001
CMD ["npm", "start"]
