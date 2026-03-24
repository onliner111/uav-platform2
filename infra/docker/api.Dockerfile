FROM node:20-alpine

WORKDIR /workspace

RUN npm install -g pnpm@10.8.1

COPY . .

RUN pnpm install --no-frozen-lockfile
RUN pnpm --filter @uav/api exec jest --runInBand
RUN pnpm --filter @uav/api test:e2e
RUN pnpm openapi:validate
RUN pnpm --filter @uav/api build

EXPOSE 3000

CMD ["pnpm", "--filter", "@uav/api", "start:prod"]
