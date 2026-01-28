#!/bin/bash

# Script para preparar e subir projeto no GitHub

cd "/Users/operanize/OS CFO"

echo "🚀 Preparando projeto para GitHub..."
echo ""

# Verificar se git está instalado
if ! command -v git &> /dev/null; then
    echo "❌ Git não está instalado. Instale primeiro."
    exit 1
fi

# Inicializar git (se não estiver)
if [ ! -d ".git" ]; then
    echo "📦 Inicializando repositório Git..."
    git init
fi

# Adicionar arquivos
echo "📝 Adicionando arquivos..."
git add .

# Fazer commit inicial
echo "💾 Criando commit inicial..."
git commit -m "feat: MVP OS CFO - Sistema de gestão financeira completo

- Autenticação com NextAuth
- CRUD de contas e categorias
- Importação de extratos (PDF/CSV)
- Conciliação de transações
- Dashboard CFO completo
- AP/AR (Contas a Pagar/Receber)
- Exportação CSV
- Design System Sydle aplicado
- Prisma + PostgreSQL
- Next.js 14 + TypeScript"

echo ""
echo "✅ Repositório local preparado!"
echo ""
echo "📋 Próximos passos:"
echo ""
echo "1. Crie um repositório no GitHub:"
echo "   - Acesse: https://github.com/new"
echo "   - Nome sugerido: os-cfo"
echo "   - Descrição: Sistema de gestão financeira para CFO"
echo "   - Público ou Privado (sua escolha)"
echo "   - NÃO marque 'Initialize with README'"
echo ""
echo "2. Após criar, execute:"
echo "   git remote add origin https://github.com/SEU_USUARIO/os-cfo.git"
echo "   git branch -M main"
echo "   git push -u origin main"
echo ""
echo "Ou se preferir SSH:"
echo "   git remote add origin git@github.com:SEU_USUARIO/os-cfo.git"
echo "   git branch -M main"
echo "   git push -u origin main"
echo ""
