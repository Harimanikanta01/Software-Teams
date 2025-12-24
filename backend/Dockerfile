FROM node:18-alpine
WORKDIR /backend
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 9000
CMD ["node","index.js"]
