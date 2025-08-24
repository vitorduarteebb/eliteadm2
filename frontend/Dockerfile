# 🚀 React Frontend - PortalAuto Modern
FROM node:18-alpine

# Definir diretório de trabalho
WORKDIR /app

# Copiar package.json e package-lock.json
COPY package*.json ./

# Instalar dependências
RUN npm ci --only=production

# Copiar código do projeto
COPY . .

# Construir aplicação
RUN npm run build

# Instalar servidor estático
RUN npm install -g serve

# Expor porta
EXPOSE 3000

# Comando padrão
CMD ["serve", "-s", "build", "-l", "3000"]
