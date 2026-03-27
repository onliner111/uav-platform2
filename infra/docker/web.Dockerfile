FROM node:20-alpine

WORKDIR /workspace

RUN npm install -g pnpm@10.8.1

COPY . .

RUN pnpm install --filter @uav/web... --no-frozen-lockfile
RUN pnpm --filter @uav/web test --run
RUN pnpm --filter @uav/web build

EXPOSE 4173

CMD ["pnpm", "--filter", "@uav/web", "preview", "--host", "0.0.0.0", "--port", "4173"]
