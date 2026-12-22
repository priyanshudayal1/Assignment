FROM node:24-slim
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package*.json ./
RUN npm ci
COPY . .
# The /api rewrite target is fixed when Next.js builds.
ARG API_URL=http://api:4000
RUN npm run build
CMD ["npm", "start"]
