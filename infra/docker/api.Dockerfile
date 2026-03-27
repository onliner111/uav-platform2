FROM node:20-alpine

WORKDIR /workspace

RUN npm install -g pnpm@10.8.1 swagger-cli@4.0.4

COPY package.json pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
COPY packages/api-client/package.json packages/api-client/package.json
COPY packages/eslint-config/package.json packages/eslint-config/package.json
COPY packages/shared/package.json packages/shared/package.json
COPY packages/tsconfig/package.json packages/tsconfig/package.json
COPY packages/ui/package.json packages/ui/package.json

RUN pnpm install --filter @uav/api... --no-frozen-lockfile

COPY . .

RUN pnpm --filter @uav/api exec jest --runInBand
RUN pnpm --filter @uav/api test:e2e
RUN swagger-cli validate openapi/api.yaml
RUN pnpm --filter @uav/api build

EXPOSE 3000

CMD ["sh", "-lc", "if [ \"$PERSISTENCE_DRIVER\" = \"postgres\" ]; then pnpm --filter @uav/api db:migrate; fi && pnpm --filter @uav/api start:prod"]
