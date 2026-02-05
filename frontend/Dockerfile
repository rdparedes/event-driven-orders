FROM node:22.12-alpine AS pruner
WORKDIR /app
COPY . .
RUN npx turbo prune --scope=frontend --docker

FROM node:22.12-alpine AS builder
WORKDIR /app
COPY --from=pruner /app/out/json/ ./
RUN rm -f package-lock.json && npm install
COPY --from=pruner /app/out/full/ ./
RUN npm run -w frontend build

FROM node:22.12-alpine AS runner
WORKDIR /app
COPY --from=builder /app /app
WORKDIR /app/frontend
EXPOSE 5173
CMD ["npm", "run", "dev", "--", "--host"]
