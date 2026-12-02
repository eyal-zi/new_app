FROM node:24-alpine AS dependencies
WORKDIR /app
COPY package*.json ./
COPY api/package.json api/package.json
COPY client/package.json client/package.json
RUN npm ci
COPY . .

FROM dependencies AS build
ARG VITE_API_URL=http://localhost:3000
ENV VITE_API_URL=${VITE_API_URL}
ARG VITE_PASS_LOGIN
ENV VITE_PASS_LOGIN=${VITE_PASS_LOGIN}
ARG VITE_ADFS_AUTHORITY
ENV VITE_ADFS_AUTHORITY=${VITE_ADFS_AUTHORITY}
ARG VITE_ADFS_CLIENT_ID
ENV VITE_ADFS_CLIENT_ID=${VITE_ADFS_CLIENT_ID}
ARG VITE_ADFS_CLIENT_SECRET
ENV VITE_ADFS_CLIENT_SECRET=${VITE_ADFS_CLIENT_SECRET}
RUN npm run build -w client

FROM build AS production
USER node
EXPOSE 8080
CMD ["npm", "run", "preview", "-w", "client"]
