FROM node:lts-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:lts-alpine AS runtime
ENV NODE_ENV=production

WORKDIR /app
COPY package*.json ./
RUN npm ci

COPY --from=build /app/public ./public
COPY --from=build /app/dist ./dist
COPY --from=build /app/views ./views

USER node
EXPOSE 8080
CMD ["node", "/app/dist/app.js"]
