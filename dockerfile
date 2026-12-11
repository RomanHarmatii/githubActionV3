FROM node:22

WORKDIR /usr/local/app

COPY . ./

RUN npm ci

EXPOSE 3000
CMD ["node", "hello.js"]