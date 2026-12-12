
FROM node:24-bookworm-slim

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

RUN npm install -g pnpm@11.25.0

WORKDIR /app

COPY . .

RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm --filter worker... install --prod --frozen-lockfile

    
ENV NODE_ENV=production

RUN chown -R node:node /app

USER node

WORKDIR /app/apps/worker

CMD ["node", "--import", "tsx", "src/index.ts"]
