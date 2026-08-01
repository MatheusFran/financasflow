'use client'

import { CATEGORIAS_MASLOW } from '@/lib/constants'
import { formatCurrency, formatDate, cn } from '@/lib/utils'
import { 
  HeartPulse, Shield, Users, Trophy, Sparkles,
  Pencil, Trash2, ArrowUpRight, ArrowDownRight
} from 'lucide-react'
import { Card } from '@/components/ui/Card'

interface TransactionCardProps {
  transacao: {
    id: string
    descricao: string
    valor: number
    tipo: string
    categoria: string
    subcategoria?: string | null
    data: Date | string
    carteira?: { nome: string }
  }
  onEdit?: () => void
  onDelete?: () => void
}

const iconMap: Record<string, typeof HeartPulse> = {
  fisiologicas: HeartPulse,
  seguranca: Shield,
  social: Users,
  estima: Trophy,
  autorrealizacao: Sparkles
}

export function TransactionCard({ transacao, onEdit, onDelete }: TransactionCardProps) {
  const categoria = CATEGORIAS_MASLOW[transacao.categoria as keyof typeof CATEGORIAS_MASLOW]
  const Icon = iconMap[transacao.categoria] || HeartPulse
  const isReceita = transacao.tipo === 'receita'

  return (
    <Card className="group">
      <div className="flex items-center gap-4 p-4">
        <div 
          className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
          style={{ backgroundColor: categoria?.corLight || '#f3f4f6' }}
        >
          <Icon 
            className="w-6 h-6" 
            style={{ color: categoria?.cor || '#6b7280' }} 
          />
        </div>

        <div className="flex-1 min-w-0">
          <p className="font-medium text-gray-900 truncate">
            {transacao.descricao}
          </p>
          <div className="flex items-center gap-2 mt-0.5">
            <span 
              className="text-xs font-medium px-2 py-0.5 rounded-full"
              style={{ 
                backgroundColor: categoria?.corLight || '#f3f4f6',
                color: categoria?.cor || '#6b7280'
              }}
            >
              {transacao.subcategoria || categoria?.nome}
            </span>
            <span className="text-xs text-gray-400">
              {transacao.carteira?.nome}
            </span>
          </div>
        </div>

        <div className="text-right shrink-0">
          <p className={cn(
            'font-bold text-lg',
            isReceita ? 'text-emerald-500' : 'text-gray-900'
          )}>
            {isReceita ? '+' : '-'}
            {formatCurrency(transacao.valor)}
          </p>
          <p className="text-xs text-gray-400 mt-0.5">
            {formatDate(transacao.data)}
          </p>
        </div>

        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={onEdit}
            className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <Pencil size={16} />
          </button>
          <button
            onClick={onDelete}
            className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </Card>
  )
}
