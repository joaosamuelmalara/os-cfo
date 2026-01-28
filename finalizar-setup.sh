#!/bin/bash

# Script Final - Executa o que é possível automaticamente

echo "🚀 Finalizando Setup - OS CFO"
echo ""

# Verificar se tudo está pronto
echo "✅ Verificando dependências..."
[ -d "node_modules" ] && echo "   ✓ node_modules existe" || echo "   ✗ Execute: npm install"
[ -f "node_modules/.prisma/client/index.js" ] && echo "   ✓ Prisma Client gerado" || echo "   ✗ Execute: npx prisma generate"

# Tentar iniciar Docker
echo ""
echo "🐘 Tentando iniciar banco de dados..."
if docker-compose up -d 2>/dev/null; then
    echo "   ✅ Docker iniciado"
    sleep 5
    
    # Tentar configurar banco
    echo ""
    echo "📊 Configurando banco de dados..."
    if npx prisma db push --accept-data-loss --skip-generate 2>/dev/null; then
        echo "   ✅ Banco configurado!"
        echo ""
        echo "🎉 Tudo pronto! Iniciando aplicação..."
        echo ""
        npm run dev
    else
        echo "   ⚠️  Aguarde alguns segundos e execute: npx prisma db push"
        echo "   Depois: npm run dev"
    fi
else
    echo "   ⚠️  Docker não acessível via CLI"
    echo ""
    echo "📋 Para finalizar manualmente:"
    echo "   1. Certifique-se que Docker Desktop está rodando"
    echo "   2. Execute: docker-compose up -d"
    echo "   3. Execute: npx prisma db push"
    echo "   4. Execute: npm run dev"
fi
