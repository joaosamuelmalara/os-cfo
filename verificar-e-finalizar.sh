#!/bin/bash

# Script que verifica e finaliza o setup automaticamente

cd "/Users/operanize/OS CFO"

echo "🔍 Verificando status do setup..."
echo ""

# Verificar dependências
if [ ! -d "node_modules" ]; then
    echo "❌ npm install - FALTANDO"
    echo "   Executando npm install..."
    npm install
else
    echo "✅ npm install - OK"
fi

# Verificar Prisma
if [ ! -f "node_modules/.prisma/client/index.js" ]; then
    echo "❌ Prisma generate - FALTANDO"
    echo "   Executando prisma generate..."
    npx prisma generate
else
    echo "✅ Prisma generate - OK"
fi

# Verificar banco
echo ""
echo "🐘 Verificando banco de dados..."
if nc -z localhost 5433 2>/dev/null; then
    echo "✅ Banco está acessível na porta 5433"
    echo ""
    echo "📊 Configurando banco de dados..."
    if npx prisma db push --accept-data-loss --skip-generate; then
        echo "✅ Banco configurado com sucesso!"
        echo ""
        echo "🎉 Setup completo! Iniciando aplicação..."
        echo ""
        npm run dev
    else
        echo "❌ Erro ao configurar banco"
        exit 1
    fi
else
    echo "❌ Banco não está acessível na porta 5433"
    echo ""
    echo "📋 Execute os seguintes comandos:"
    echo "   1. docker-compose up -d"
    echo "   2. bash verificar-e-finalizar.sh"
    echo ""
    echo "Ou execute tudo de uma vez:"
    echo "   docker-compose up -d && sleep 5 && npx prisma db push && npm run dev"
fi
