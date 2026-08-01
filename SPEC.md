# FinanceFlow - Sistema de Finanças Pessoais baseado na Pirâmide de Maslow

## 1. Conceito & Visão

**FinanceFlow** reorganiza o controle financeiro pessoal através das necessidades humanas de Maslow. Em vez de categorization arbitrária de gastos, o usuário enxerga suas finanças como uma jornada de crescimento: das necessidades básicas (fisiológicas) até a autorrealização. A interface transmite **calma e controle** — cores suaves, tipografia elegante, e micro-animações que celebram cada progresso. É um sistema que ajuda não apenas a controlar dinheiro, mas a entender o propósito de cada gasto.

## 2. Design Language

### Aesthetic Direction
Minimalismo orgânico com toques de cor que representam cada nível de Maslow. Inspiração em aplicativos de wellness — interfaces que transmitem serenidade e progresso gradual.

### Color Palette
```
--bg-primary: #FAFBFC
--bg-secondary: #FFFFFF
--text-primary: #1A1D21
--text-secondary: #6B7280
--text-muted: #9CA3AF

/* Níveis Maslow */
--maslow-fisiologicas: #10B981    /* Verde esmeralda - Sobrevivência */
--maslow-seguranca: #3B82F6       /* Azul - Proteção */
--maslow-social: #8B5CF6          /* Roxo - Conexões */
--maslow-estima: #F59E0B          /* Âmbar - Reconhecimento */
--maslow-autorrealizacao: #EC4899 /* Rosa - Crescimento */

--success: #10B981
--warning: #F59E0B
--error: #EF4444
--border: #E5E7EB
```

### Typography
- **Headings**: "DM Serif Display" — elegante, com serifa sutil
- **Body**: "Inter" — legibilidade moderna
- **Monospace (valores)**: "JetBrains Mono" — números alinhados

### Spatial System
- Base unit: 4px
- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64px
- Border radius: 8px (cards), 12px (modals), 9999px (pills)
- Shadows: Subtle, low-contrast (0 1px 3px rgba(0,0,0,0.08))

### Motion Philosophy
- Entrada de páginas: fade-in 300ms ease-out
- Cards: scale(0.98) → scale(1) com opacity no hover
- Transações: slide-in lateral de 200ms
- Celebrações de metas: confetti sutil em完成
- Loading states: skeleton com shimmer suave

## 3. Layout & Structure

### Estrutura de Páginas

```
/                     → Dashboard (pirâmide visual + resumo)
/transacoes           → Lista de transações com filtros
/adicionar            → Formulário de nova transação
/relatorios           → Gráficos e análises
/metodos-pagamento    → Gerenciar carteiras/contas
/configuracoes        → Perfil e configurações
/login                → Autenticação
/cadastro             → Registro
```

### Dashboard - A Pirâmide Visual
A página principal exibe uma pirâmide interativa mostrando:
- Cada nível de Maslow como uma seção colorida
- Percentual de gastos/necessidades em cada nível
- Barra de progresso para objetivos de cada nível
- Insight contextual ("Você está priorizando bem seus recursos")

### Responsive Strategy
- Mobile-first: interface touch-friendly, bottom navigation
- Tablet: sidebar colapsável, grid 2 colunas
- Desktop: sidebar fixa, grid 3-4 colunas, painel de detalhes

## 4. Features & Interactions

### 4.1 Autenticação
- Login com email/senha (criptografia bcrypt)
- Sessão com JWT (httpOnly cookies)
- Logout com confirmação
- "Lembrar-me" opcional (7 dias vs 1 dia)

### 4.2 Transações
- **Campos**: descrição, valor, categoria (nível Maslow), método de pagamento, data, tipo (receita/despesa), recorrência
- **Categorias por nível Maslow**:
  - **Fisiológicas**: Alimentação, Saúde, Transporte, moradia
  - **Segurança**: Seguros, Investimentos, Reserva emergência, Manutenção
  - **Social**: Lazer, Presentes, Eventos, Assinaturas sociais
  - **Estima**: Educação, Desenvolvimento pessoal, Carreira, Reconhecimento
  - **Autorrealização**: Viagens, Hobby, Doações, Experiências

- **Interações**:
  - Criar: modal com validação inline
  - Editar: clique na transação → modal de edição
  - Excluir: swipe (mobile) ou botão com confirmação
  - Filtros: por data, categoria, tipo, método de pagamento
  - Busca: por descrição

### 4.3 Métodos de Pagamento (Carteiras)
- Nome, tipo (carteira digital, conta bancária, dinheiro, cartão), saldo atual
- Transferências entre carteiras
- Visualização de saldo consolidado

### 4.4 Relatórios
- Gráfico de rosca: distribuição por nível Maslow
- Gráfico de barras: evolução mensal
- Comparativo: este mês vs mês anterior
- Resumo: total receitas, total despesas, saldo, economia (%)

### 4.5 Metas e Objetivos
- Definir percentual alvo para cada nível Maslow
- Alertas quando gastos em um nível excedem o planejado
- Celebração visual ao manter equilíbrio

### 4.6 Estados

| Estado | Comportamento |
|--------|---------------|
| Empty (sem transações) | Ilustração amigável + CTA para adicionar |
| Loading | Skeleton com shimmer |
| Error | Toast com mensagem + retry |
| Success | Toast verde + close automático 3s |
| Form validation | Highlight vermelho + mensagem inline |

## 5. Component Inventory

### Navigation
- **Sidebar** (desktop): Logo, nav items com ícones, user avatar, logout
- **Bottom Nav** (mobile): 4 itens principais (Dashboard, Transações, Adicionar, Mais)
- **Top Bar**: Título da página, ações contextuais

### Cards
- **TransactionCard**: Ícone categoria, descrição, valor (verde/vermelho), data, badge tipo
- **WalletCard**: Nome, tipo ícone, saldo, barra de progresso se meta definida
- **MaslowLevelCard**: Nível nome, cor, percentual, mini gráfico, ações

### Forms
- **Input**: Label, input, helper text, error state, ícone opcional
- **Select**: Dropdown com search, múltipla seleção opcional
- **DatePicker**: Calendário com range selection
- **AmountInput**: Formatador de moeda, prefixo R$, teclado numérico mobile

### Feedback
- **Toast**: Success/error/warning/info, dismissível
- **Modal**: Overlay blur, animação scale, focus trap
- **ConfirmDialog**: Título, mensagem, ações primária/secundária

### Data Display
- **Table**: Transações com ordenação, paginação, ações row-level
- **Chart**: Recharts com tema consistente
- **Progress**: Barra com gradiente por nível Maslow

## 6. Technical Approach

### Stack
- **Framework**: Next.js 14 (App Router)
- **Database**: SQLite + Prisma ORM (gratuito, simples, embedded)
- **Auth**: NextAuth.js com Credentials provider
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Icons**: Lucide React
- **Forms**: React Hook Form + Zod

### Arquitetura

```
/app
  /(auth)
    /login
    /cadastro
  /(dashboard)
    /page.tsx              → Dashboard
    /transacoes/page.tsx
    /adicionar/page.tsx
    /relatorios/page.tsx
    /metodos-pagamento/page.tsx
    /configuracoes/page.tsx
  /api
    /auth/[...nextauth]
    /transacoes
    /carteiras
    /usuarios

/components
  /ui                      → Componentes base
  /dashboard               → Componentes específicos
  /transacoes
  /forms

/lib
  /prisma.ts              → Cliente Prisma
  /auth.ts                → Config NextAuth
  /utils.ts               → Helpers

/prisma
  /schema.prisma          → Definição do banco

/styles
  /globals.css            → Variáveis CSS, reset
```

### Data Model

```prisma
model User {
  id          String   @id @default(cuid())
  email       String   @unique
  password    String
  name        String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  transacoes  Transacao[]
  carteiras   Carteira[]
}

model Carteira {
  id          String   @id @default(cuid())
  nome        String
  tipo        String   // 'carteira_digital' | 'conta_bancaria' | 'dinheiro' | 'cartao'
  saldo       Float    @default(0)
  icone       String?
  userId      String
  user        User     @relation(fields: [userId], references: [id])
  createdAt   DateTime @default(now())
  transacoes  Transacao[]
}

model Transacao {
  id              String   @id @default(cuid())
  descricao       String
  valor           Float
  tipo            String   // 'receita' | 'despesa'
  categoria       String   // nível Maslow
  subcategoria    String?
  data            DateTime
  recorrencia     String?  // 'unico' | 'mensal' | 'semanal'
  observacoes     String?
  userId          String
  user            User     @relation(fields: [userId], references: [id])
  carteiraId      String
  carteira        Carteira @relation(fields: [carteiraId], references: [id])
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
}
```

### API Endpoints

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| POST | /api/auth/register | Criar usuário |
| POST | /api/auth/[...nextauth] | Autenticação |
| GET | /api/transacoes | Listar transações (filtros) |
| POST | /api/transacoes | Criar transação |
| PUT | /api/transacoes/[id] | Atualizar transação |
| DELETE | /api/transacoes/[id] | Excluir transação |
| GET | /api/carteiras | Listar carteiras |
| POST | /api/carteiras | Criar carteira |
| PUT | /api/carteiras/[id] | Atualizar carteira |
| DELETE | /api/carteiras/[id] | Excluir carteira |
| GET | /api/relatorios/resumo | Dados para gráficos |
