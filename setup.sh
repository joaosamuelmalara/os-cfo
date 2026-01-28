#!/bin/bash

# Script de Setup - OS CFO
# Execute: bash setup.sh

set -e

echo "🚀 Iniciando setup do OS CFO..."
echo ""

# 1. Instalar dependências
echo "📦 Instalando dependências (pode demorar alguns minutos)..."
npm install

# 2. Iniciar banco de dados
echo ""
echo "🐘 Iniciando banco de dados PostgreSQL..."
docker-compose up -d

# Aguardar banco ficar pronto
echo "⏳ Aguardando banco de dados ficar pronto..."
sleep 5

# 3. Configurar Prisma
echo ""
echo "🔧 Configurando Prisma..."
npx prisma generate
npx prisma db push

echo ""
echo "✅ Setup concluído!"
echo ""
echo "Para iniciar a aplicação, execute:"
echo "  npm run dev"
echo ""
echo "Depois acesse: http://localhost:3000"
