FROM node:18-alpine AS build

WORKDIR /app
ARG http://localhost:9000
ENV VITE_REACT_APP_URL=http://localhost:9000
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html   
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
