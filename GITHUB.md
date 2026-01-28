# Como subir o projeto no GitHub

## Opção 1: Via Script Automático

Execute o script preparado:

```bash
bash prepare-github.sh
```

Depois siga as instruções que aparecerão.

## Opção 2: Manual (Passo a Passo)

### 1. Inicializar Git (se ainda não fez)

```bash
cd "/Users/operanize/OS CFO"
git init
```

### 2. Adicionar arquivos

```bash
git add .
```

### 3. Fazer commit inicial

```bash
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
```

### 4. Criar repositório no GitHub

1. Acesse: https://github.com/new
2. Nome do repositório: `os-cfo` (ou outro de sua preferência)
3. Descrição: `Sistema de gestão financeira para CFO`
4. Escolha: Público ou Privado
5. **NÃO marque** "Initialize with README", "Add .gitignore" ou "Choose a license"
6. Clique em "Create repository"

### 5. Conectar e fazer push

**Se usar HTTPS:**

```bash
git remote add origin https://github.com/SEU_USUARIO/os-cfo.git
git branch -M main
git push -u origin main
```

**Se usar SSH:**

```bash
git remote add origin git@github.com:SEU_USUARIO/os-cfo.git
git branch -M main
git push -u origin main
```

Substitua `SEU_USUARIO` pelo seu username do GitHub.

## Opção 3: Via GitHub CLI (gh)

Se você tem o GitHub CLI instalado:

```bash
# Criar repositório e fazer push de uma vez
gh repo create os-cfo --private --source=. --remote=origin --push
```

Ou público:

```bash
gh repo create os-cfo --public --source=. --remote=origin --push
```

## Verificação

Após o push, acesse:
```
https://github.com/SEU_USUARIO/os-cfo
```

Você deve ver todos os arquivos do projeto lá!

---

**Dica:** Se pedir autenticação, use um Personal Access Token (não sua senha) ou configure SSH keys.
