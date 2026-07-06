FROM node:20-alpine AS base
RUN apk add --no-cache openssl libc6-compat
WORKDIR /app
COPY package*.json ./
RUN npm ci

COPY . .

# Target: backend-dev
FROM base AS backend-dev
ENV PORT=3000
CMD ["sh", "-c", "npx prisma generate && npx prisma db push && npm run prisma:seed && npm run dev:server"]

# Target: frontend-dev
FROM base AS frontend-dev
CMD ["npm", "run", "dev:client"]
