#Stage 1: Building Stage

FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json ./

RUN npm ci  --omit=dev

COPY . .


# Stage 2: Runtime Stage

FROM node:22-alpine AS runtime

WORKDIR /app

COPY --from=build /app /app 


EXPOSE 5000

CMD ["npm","start"]

