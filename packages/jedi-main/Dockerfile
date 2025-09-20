FROM node:20-alpine AS build
WORKDIR /app
# copy root files needed for build (tsconfig, tailwind, etc.)
	COPY tsconfig.base.json ./
	COPY tailwind.config.cjs ./
	COPY postcss.config.cjs ./
	# Provide a root tsconfig that extends the base so build tools resolve properly
	RUN printf '{"extends":"./tsconfig.base.json"}' > /app/tsconfig.json
	# copy package into nested path so relative extends work
	RUN mkdir -p /app/packages/jedi-main
	COPY packages/jedi-main/package.json /app/packages/jedi-main/
	COPY packages/jedi-main /app/packages/jedi-main/
	# copy shared package so local imports to shared/src resolve during build
	COPY packages/shared /app/packages/shared/
	# copy build configs into package so PostCSS/Tailwind resolve from package node_modules
	COPY postcss.config.cjs /app/packages/jedi-main/postcss.config.cjs
	COPY tailwind.config.cjs /app/packages/jedi-main/tailwind.config.cjs
	WORKDIR /app/packages/jedi-main
	ENV NODE_ENV=development
	RUN npm ci || npm install
	RUN npm run build
	ENV NODE_ENV=production

FROM nginx:stable-alpine
COPY --from=build /app/packages/jedi-main/dist /usr/share/nginx/html
EXPOSE 3000
CMD ["nginx", "-g", "daemon off;"]
