FROM mcr.microsoft.com/playwright:v1.65.1-noble

WORKDIR /work
COPY . .
RUN npm ci

CMD ["npm", "run", "pw:test:seo"]