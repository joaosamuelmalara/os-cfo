# OS CFO - Sistema de Gestão Financeira

Sistema completo de gestão financeira com foco em CFO, desenvolvido com Next.js, TypeScript, Prisma e PostgreSQL.

## 🚀 Funcionalidades (MVP)

- ✅ Autenticação (Login/Registro)
- ✅ Cadastro de Contas Bancárias e Categorias
- ✅ Importação de Extratos (PDF e CSV)
- ✅ Preview Editável de Transações Importadas
- ✅ Conciliação de Transações
- ✅ Dashboard CFO (Saldo, Fluxo de Caixa, AP/AR)
- ✅ Contas a Pagar e Receber
- ✅ Exportação CSV
- ✅ Persistência de Dados

## 📋 Pré-requisitos

- Node.js 18+ 
- Docker e Docker Compose
- npm ou yarn

## 🛠️ Instalação

1. **Clone o repositório e instale as dependências:**

```bash
npm install
```

2. **Configure as variáveis de ambiente:**

Copie o arquivo `.env.example` para `.env`:

```bash
cp .env.example .env
```

Edite o `.env` e ajuste se necessário (as configurações padrão funcionam para desenvolvimento local).

3. **Inicie o banco de dados PostgreSQL:**

```bash
docker-compose up -d
```

4. **Configure o banco de dados:**

```bash
npx prisma generate
npx prisma db push
```

5. **Inicie o servidor de desenvolvimento:**

```bash
npm run dev
```

6. **Acesse a aplicação:**

Abra [http://localhost:3000](http://localhost:3000) no seu navegador.

## 📝 Uso

### Primeiro Acesso

1. Acesse `/register` para criar uma conta
2. Faça login em `/login`
3. Você será redirecionado para o Dashboard

### Configuração Inicial

1. **Cadastre Contas Bancárias:**
   - Vá em "Contas" no menu lateral
   - Clique em "+ Nova Conta"
   - Preencha os dados e salve

2. **Cadastre Categorias:**
   - Na mesma página "Contas"
   - Clique em "+ Nova Categoria"
   - Defina nome, tipo (Receita/Despesa/Transferência) e cor

### Importar Extratos

1. Vá em "Importar" no menu lateral
2. Selecione um arquivo PDF ou CSV
3. Revise as transações extraídas
4. Edite se necessário (data, descrição, valor, conta, categoria)
5. Clique em "Importar" para confirmar

### Conciliação

1. Vá em "Conciliação"
2. Selecione as transações que foram confirmadas no extrato
3. Clique em "Marcar como conciliado" ou use a seleção em massa

### Contas a Pagar/Receber

1. Vá em "AP/AR"
2. Escolha a aba "Contas a Pagar" ou "Contas a Receber"
3. Clique em "+ Nova" para criar
4. Marque como pago/recebido quando ocorrer

## 🗄️ Estrutura do Banco de Dados

O sistema usa Prisma ORM com PostgreSQL. Os principais modelos são:

- **User**: Usuários do sistema
- **Account**: Contas bancárias
- **Category**: Categorias de transações
- **Transaction**: Transações financeiras
- **Payable**: Contas a pagar
- **Receivable**: Contas a receber

## 🔧 Scripts Disponíveis

- `npm run dev` - Inicia o servidor de desenvolvimento
- `npm run build` - Cria build de produção
- `npm run start` - Inicia o servidor de produção
- `npm run db:generate` - Gera o cliente Prisma
- `npm run db:push` - Sincroniza o schema com o banco
- `npm run db:studio` - Abre o Prisma Studio

## 📦 Stack Tecnológica

- **Frontend/Backend**: Next.js 14 (App Router)
- **Linguagem**: TypeScript
- **ORM**: Prisma
- **Banco de Dados**: PostgreSQL
- **Autenticação**: NextAuth.js
- **Estilização**: Tailwind CSS
- **Gráficos**: Recharts
- **Parser PDF**: pdf-parse

## 🏗️ Backend NestJS (esqueleto)

- Dentro da pasta `backend/` há um projeto NestJS mínimo com JWT/RBAC, queue BullMQ e endpoints de KPI/education.
- Para rodar esse backend:

```bash
cd backend
npm install
cp .env.example .env
npm run start:dev
```

- O backend responde em `http://localhost:4000` com:
  - `POST /auth/login` → JWT para recursos protegidos (exemplo: cfo@oscfo.test / Test1234)
  - `POST /import/queue`
  - `GET /education/lessons`
  - `GET /kpi/insights`

- O frontend já consome `/education/lessons` e `/kpi/insights` via `NEXT_PUBLIC_API_URL`.

## 🐛 Solução de Problemas

### Erro de conexão com o banco

Certifique-se de que o Docker está rodando e o container do PostgreSQL está ativo:

```bash
docker-compose ps
```

### Erro ao importar PDF

O parser de PDF funciona melhor com extratos em texto. Se o PDF for uma imagem, será necessário OCR primeiro.

### Dados não aparecem

Verifique se você está logado e se os dados pertencem ao seu usuário. Cada usuário só vê seus próprios dados.

## 📄 Licença

Este projeto é privado e de uso interno.

## 🎯 Próximos Passos (Fase 2)

- DRE completo
- KPIs avançados
- Forecast e projeções
- Rotinas automatizadas
- CFO Coach completo
- Alertas inteligentes
- Integração com IA
- Orçamento e cenários
- Auditoria completa
- RBAC (controle de acesso)

---

**Desenvolvido para uso imediato. Foco em funcionalidade e simplicidade.**
