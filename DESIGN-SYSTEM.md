# Design System - OS CFO (Sydle Inspired)

## 🎨 Cores

### Primary (Azul Corporativo)
- `primary-50` a `primary-900`: Tons de azul para ações principais
- Uso: Botões primários, links, destaques

### Neutral (Cinzas)
- `neutral-50` a `neutral-900`: Escala de cinzas para textos e fundos
- Uso: Textos, bordas, fundos neutros

### Success (Verde)
- `success-50` a `success-900`: Para ações positivas
- Uso: Receitas, status "pago/recebido", sucesso

### Error (Vermelho)
- `error-50` a `error-900`: Para ações negativas
- Uso: Despesas, status "vencido", erros

### Warning (Amarelo)
- `warning-50` a `warning-900`: Para avisos
- Uso: Status "pendente", alertas

## 📝 Tipografia

- **Fonte**: Inter (Google Fonts)
- **Tamanhos**: xs, sm, base, lg, xl, 2xl, 3xl
- **Pesos**: 300 (light), 400 (normal), 500 (medium), 600 (semibold), 700 (bold)

## 🧩 Componentes

### Botões

```tsx
// Primário
<button className="btn btn-primary btn-md">Salvar</button>

// Secundário
<button className="btn btn-secondary btn-md">Cancelar</button>

// Outline
<button className="btn btn-outline btn-md">Ver mais</button>

// Ghost
<button className="btn btn-ghost btn-md">Ação</button>
```

### Cards

```tsx
<div className="card p-6">
  <div className="card-header">
    <h3>Título</h3>
  </div>
  <div className="card-body">
    Conteúdo
  </div>
</div>
```

### Inputs

```tsx
<input className="input input-md" type="text" />
<input className="input input-sm" type="text" />
```

### Badges

```tsx
<span className="badge-success">Pago</span>
<span className="badge-error">Vencido</span>
<span className="badge-warning">Pendente</span>
<span className="badge-neutral">Neutro</span>
```

### Tabelas

```tsx
<table className="table">
  <thead>
    <tr>
      <th>Coluna 1</th>
      <th>Coluna 2</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Dado 1</td>
      <td>Dado 2</td>
    </tr>
  </tbody>
</table>
```

### Sidebar

```tsx
<Link className="sidebar-item-active">Item Ativo</Link>
<Link className="sidebar-item-inactive">Item Inativo</Link>
```

## 📐 Espaçamento

- `xs`: 0.5rem (8px)
- `sm`: 0.75rem (12px)
- `md`: 1rem (16px)
- `lg`: 1.5rem (24px)
- `xl`: 2rem (32px)
- `2xl`: 3rem (48px)

## 🎯 Princípios

1. **Consistência**: Use sempre as classes do design system
2. **Hierarquia**: Primary para ações principais, neutral para secundárias
3. **Feedback**: Success/Error/Warning para estados claros
4. **Acessibilidade**: Contraste adequado e estados de foco visíveis

## 🔧 Uso

Importe os tokens quando necessário:

```tsx
import { colors, spacing, typography } from "@/lib/design-tokens"
```

---

**Design System aplicado em todo o projeto para consistência visual.**
