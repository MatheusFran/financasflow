export const CATEGORIAS_MASLOW = {
  fisiologicas: {
    nome: 'Neces. Fisiológicas',
    cor: '#10B981',
    corLight: '#D1FAE5',
    icone: 'heart-pulse',
    subcategorias: ['Alimentação', 'Saúde', 'Transporte', 'Moradia', 'Utilidades']
  },
  seguranca: {
    nome: 'Segurança',
    cor: '#3B82F6',
    corLight: '#DBEAFE',
    icone: 'shield',
    subcategorias: ['Seguros', 'Investimentos', 'Reserva Emergencial', 'Manutenção']
  },
  social: {
    nome: 'Social',
    cor: '#8B5CF6',
    corLight: '#EDE9FE',
    icone: 'users',
    subcategorias: ['Lazer', 'Presentes', 'Eventos', 'Assinaturas', 'Roupas']
  },
  estima: {
    nome: 'Estima',
    cor: '#F59E0B',
    corLight: '#FEF3C7',
    icone: 'trophy',
    subcategorias: ['Educação', 'Desenvolvimento', 'Carreira', 'Reconhecimento']
  },
  autorrealizacao: {
    nome: 'Autorrealização',
    cor: '#EC4899',
    corLight: '#FCE7F3',
    icone: 'sparkles',
    subcategorias: ['Viagens', 'Hobby', 'Doações', 'Experiências', 'Espiritualidade']
  }
} as const

export const TIPOS_CARTEIRA = {
  carteira_digital: { nome: 'Carteira Digital', icone: 'smartphone' },
  conta_bancaria: { nome: 'Conta Bancária', icone: 'landmark' },
  dinheiro: { nome: 'Dinheiro', icone: 'banknote' },
  cartao: { nome: 'Cartão', icone: 'credit-card' }
} as const

export const TIPOS_RECORRENCIA = {
  unico: 'Único',
  semanal: 'Semanal',
  mensal: 'Mensal',
  anual: 'Anual'
} as const

export const TIPO_TRANSACAO = {
  receita: 'Receita',
  despesa: 'Despesa'
} as const
