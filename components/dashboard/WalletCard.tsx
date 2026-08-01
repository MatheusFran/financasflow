'use client'

import { TIPOS_CARTEIRA } from '@/lib/constants'
import { formatCurrency, cn } from '@/lib/utils'
import { 
  Smartphone, Landmark, Banknote, CreditCard, Wallet as WalletIcon,
  Pencil, Trash2
} from 'lucide-react'
import { Card } from '@/components/ui/Card'

interface WalletCardProps {
  carteira: {
    id: string
    nome: string
    tipo: string
    saldo: number
  }
  onEdit?: () => void
  onDelete?: () => void
}

const iconMap: Record<string, typeof Smartphone> = {
  carteira_digital: Smartphone,
  conta_bancaria: Landmark,
  dinheiro: Banknote,
  cartao: CreditCard
}

export function WalletCard({ carteira, onEdit, onDelete }: WalletCardProps) {
  const tipo = TIPOS_CARTEIRA[carteira.tipo as keyof typeof TIPOS_CARTEIRA]
  const Icon = iconMap[carteira.tipo] || WalletIcon

  return (
    <Card className="group">
      <div className="p-5">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
              <Icon className="w-5 h-5 text-gray-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">{carteira.nome}</h3>
              <p className="text-sm text-gray-500">{tipo?.nome || carteira.tipo}</p>
            </div>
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

        <div className="pt-4 border-t border-gray-100">
          <p className="text-sm text-gray-500 mb-1">Saldo atual</p>
          <p className={cn(
            'text-2xl font-bold',
            carteira.saldo >= 0 ? 'text-gray-900' : 'text-red-500'
          )}>
            {formatCurrency(carteira.saldo)}
          </p>
        </div>
      </div>
    </Card>
  )
}
