# Stage 1: Build Angular application
FROM node:18 as build-step
WORKDIR /app
COPY package.json ./
COPY package-lock.json ./
RUN npm install --force
COPY . .
RUN NODE_OPTIONS="--max-old-space-size=8192" yarn build --configuration production

# Stage 2: Serve application with Express.js
FROM node:18
WORKDIR /app
COPY --from=build-step /app/dist ./dist
COPY ./proxy-server ./
RUN npm install --force
CMD [ "node", "server.js" ]
