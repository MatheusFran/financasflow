'use client'

import { CATEGORIAS_MASLOW } from '@/lib/constants'
import { cn } from '@/lib/utils'

interface MaslowPyramidProps {
  data: Record<string, { valor: number; percentual: number }>
}

export function MaslowPyramid({ data }: MaslowPyramidProps) {
  const levels = [
    { key: 'autorrealizacao', height: 'h-16' },
    { key: 'estima', height: 'h-20' },
    { key: 'social', height: 'h-24' },
    { key: 'seguranca', height: 'h-28' },
    { key: 'fisiologicas', height: 'h-32' }
  ]

  const total = Object.values(data).reduce((acc, d) => acc + d.valor, 0)

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative w-full max-w-sm">
        {/* Pirâmide SVG */}
        <svg viewBox="0 0 400 300" className="w-full h-auto">
          {/* Nível 5 - Autorrealização (topo) */}
          <polygon
            points="200,10 240,50 160,50"
            fill={CATEGORIAS_MASLOW.autorrealizacao.cor}
            className="opacity-90"
          />
          {/* Nível 4 - Estima */}
          <polygon
            points="160,55 240,55 270,90 130,90"
            fill={CATEGORIAS_MASLOW.estima.cor}
            className="opacity-90"
          />
          {/* Nível 3 - Social */}
          <polygon
            points="130,95 270,95 300,135 100,135"
            fill={CATEGORIAS_MASLOW.social.cor}
            className="opacity-90"
          />
          {/* Nível 2 - Segurança */}
          <polygon
            points="100,140 300,140 330,180 70,180"
            fill={CATEGORIAS_MASLOW.seguranca.cor}
            className="opacity-90"
          />
          {/* Nível 1 - Fisiológicas (base) */}
          <polygon
            points="70,185 330,185 370,230 30,230"
            fill={CATEGORIAS_MASLOW.fisiologicas.cor}
            className="opacity-90"
          />
        </svg>

        {/* Labels */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1 w-16 text-center">
          <span className="text-[10px] font-medium text-pink-600 block leading-tight">
            {CATEGORIAS_MASLOW.autorrealizacao.nome}
          </span>
          <span className="text-xs font-bold text-pink-600">
            {data.autorrealizacao?.percentual || 0}%
          </span>
        </div>
        <div className="absolute top-[18%] left-1/2 -translate-x-1/2 -translate-y-1 w-20 text-center">
          <span className="text-[10px] font-medium text-amber-600 block leading-tight">
            {CATEGORIAS_MASLOW.estima.nome}
          </span>
          <span className="text-xs font-bold text-amber-600">
            {data.estima?.percentual || 0}%
          </span>
        </div>
        <div className="absolute top-[33%] left-1/2 -translate-x-1/2 -translate-y-1 w-24 text-center">
          <span className="text-[10px] font-medium text-violet-600 block leading-tight">
            {CATEGORIAS_MASLOW.social.nome}
          </span>
          <span className="text-xs font-bold text-violet-600">
            {data.social?.percentual || 0}%
          </span>
        </div>
        <div className="absolute top-[50%] left-1/2 -translate-x-1/2 -translate-y-1 w-28 text-center">
          <span className="text-[10px] font-medium text-blue-600 block leading-tight">
            {CATEGORIAS_MASLOW.seguranca.nome}
          </span>
          <span className="text-xs font-bold text-blue-600">
            {data.seguranca?.percentual || 0}%
          </span>
        </div>
        <div className="absolute top-[68%] left-1/2 -translate-x-1/2 -translate-y-1 w-32 text-center">
          <span className="text-[10px] font-medium text-emerald-600 block leading-tight">
            {CATEGORIAS_MASLOW.fisiologicas.nome}
          </span>
          <span className="text-xs font-bold text-emerald-600">
            {data.fisiologicas?.percentual || 0}%
          </span>
        </div>
      </div>

      {/* Legenda */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-2 w-full max-w-2xl">
        {Object.entries(CATEGORIAS_MASLOW).map(([key, cat]) => (
          <div 
            key={key}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white border border-gray-100"
          >
            <div 
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: cat.cor }}
            />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-gray-700 truncate">
                {cat.nome}
              </p>
              <p className="text-xs font-bold" style={{ color: cat.cor }}>
                {new Intl.NumberFormat('pt-BR', {
                  style: 'currency',
                  currency: 'BRL'
                }).format(data[key]?.valor || 0)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
