#!/bin/bash

# Script de Setup Automático - OS CFO
# Tenta executar tudo automaticamente

set -e

echo "🚀 Setup Automático - OS CFO"
echo ""

# 1. Verificar se npm install foi feito
if [ ! -d "node_modules" ]; then
    echo "📦 Instalando dependências..."
    npm install
else
    echo "✅ Dependências já instaladas"
fi

# 2. Gerar Prisma Client
echo ""
echo "🔧 Gerando Prisma Client..."
npx prisma generate

# 3. Tentar iniciar Docker
echo ""
echo "🐘 Tentando iniciar banco de dados..."
if docker-compose up -d 2>/dev/null; then
    echo "✅ Docker iniciado com sucesso"
    sleep 5
else
    echo "⚠️  Não foi possível iniciar Docker automaticamente"
    echo "   Execute manualmente: docker-compose up -d"
    exit 1
fi

# 4. Aguardar banco ficar pronto
echo ""
echo "⏳ Aguardando banco ficar pronto..."
for i in {1..30}; do
    if npx prisma db push --accept-data-loss --skip-generate 2>/dev/null; then
        echo "✅ Banco configurado com sucesso!"
        break
    fi
    if [ $i -eq 30 ]; then
        echo "❌ Timeout aguardando banco"
        exit 1
    fi
    sleep 1
done

echo ""
echo "✅ Setup completo!"
echo ""
echo "Para iniciar a aplicação:"
echo "  npm run dev"
echo ""
echo "Acesse: http://localhost:3000"
