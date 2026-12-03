FROM node:20-slim
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev
COPY . .
ENV PORT=8790
EXPOSE 8790
CMD ["node", "server.mjs"]
