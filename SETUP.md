# Setup Rápido - OS CFO

## Passos para rodar o sistema

### 1. Instalar dependências
```bash
npm install
```

### 2. Iniciar banco de dados
```bash
docker-compose up -d
```

### 3. Configurar banco
```bash
npx prisma generate
npx prisma db push
```

### 4. Rodar aplicação
```bash
npm run dev
```

### 5. Acessar
Abra http://localhost:3000

### 6. Criar conta
- Acesse http://localhost:3000/register
- Crie sua conta
- Faça login

## Verificação

Após seguir os passos acima, você deve conseguir:

✅ Fazer login
✅ Cadastrar contas bancárias
✅ Cadastrar categorias
✅ Importar extratos (PDF/CSV)
✅ Ver dashboard com dados
✅ Conciliar transações
✅ Gerenciar AP/AR

## Problemas Comuns

**Erro de conexão com banco:**
- Verifique se Docker está rodando: `docker-compose ps`
- Reinicie: `docker-compose restart`

**Erro de módulo não encontrado:**
- Execute: `npm install` novamente

**Erro de Prisma:**
- Execute: `npx prisma generate` e `npx prisma db push`

---

**Sistema pronto para uso! 🚀**
