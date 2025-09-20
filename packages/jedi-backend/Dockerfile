FROM node:20-alpine
WORKDIR /app
COPY tsconfig.base.json /app/tsconfig.base.json
COPY packages/jedi-backend/package.json /app/packages/jedi-backend/package.json
COPY packages/jedi-backend /app/packages/jedi-backend
COPY packages/shared /app/packages/shared
COPY tsconfig.base.json /app/packages/jedi-backend/tsconfig.base.json
WORKDIR /app/packages/jedi-backend
ENV NODE_ENV=development
RUN npm ci || npm install
RUN npm run build
ENV NODE_ENV=production
EXPOSE 3000
CMD ["node", "dist/jedi-backend/src/index.js"]
