FROM node:20-alpine AS build
WORKDIR /app
COPY tsconfig.base.json /app/tsconfig.base.json
COPY tailwind.config.cjs /app/tailwind.config.cjs
COPY postcss.config.cjs /app/postcss.config.cjs
RUN mkdir -p /app/packages/jedi-admin
COPY packages/jedi-admin/package.json /app/packages/jedi-admin/package.json
COPY packages/jedi-admin /app/packages/jedi-admin
WORKDIR /app/packages/jedi-admin
ENV NODE_ENV=development
RUN npm ci || npm install
RUN npm run build

FROM nginx:stable-alpine
COPY --from=build /app/packages/jedi-admin/dist /usr/share/nginx/html
EXPOSE 3000
CMD ["nginx", "-g", "daemon off;"]
