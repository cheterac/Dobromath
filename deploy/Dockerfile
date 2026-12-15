FROM node:24-bookworm-slim
WORKDIR /opt/dobromath
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund --ignore-scripts && npm cache clean --force
COPY server/ ./server/
COPY shared/ ./shared/
COPY dist/ ./dist/
USER node
CMD ["node", "server/index.js"]
