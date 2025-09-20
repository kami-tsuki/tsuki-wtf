FROM node:20-alpine AS build
WORKDIR /app
COPY tsconfig.base.json /app/tsconfig.base.json
COPY tailwind.config.cjs /app/tailwind.config.cjs
COPY postcss.config.cjs /app/postcss.config.cjs
RUN printf '{"extends":"./tsconfig.base.json"}' > /app/tsconfig.json
COPY packages/jedi-dashboard/package.json /app/packages/jedi-dashboard/package.json
COPY packages/jedi-dashboard /app/packages/jedi-dashboard
# copy build configs into package so PostCSS/Tailwind resolve from package node_modules
COPY postcss.config.cjs /app/packages/jedi-dashboard/postcss.config.cjs
COPY tailwind.config.cjs /app/packages/jedi-dashboard/tailwind.config.cjs
WORKDIR /app/packages/jedi-dashboard
# ensure devDependencies are installed during build
ENV NODE_ENV=development
RUN npm ci || npm install
RUN npm run build
ENV NODE_ENV=production

FROM nginx:stable-alpine
COPY --from=build /app/packages/jedi-dashboard/dist /usr/share/nginx/html
EXPOSE 3000
CMD ["nginx", "-g", "daemon off;"]
