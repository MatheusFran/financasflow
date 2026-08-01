'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { redirect } from 'next/navigation'
import { TrendingUp, TrendingDown, Wallet, PiggyBank, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { DashboardLayout } from '@/components/ui/DashboardLayout'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { MaslowPyramid } from '@/components/dashboard/MaslowPyramid'
import { TransactionCard } from '@/components/dashboard/TransactionCard'
import { formatCurrency } from '@/lib/utils'
import { Button } from '@/components/ui/Button'

interface Transacao {
  id: string
  descricao: string
  valor: number
  tipo: string
  categoria: string
  subcategoria: string | null
  data: string
  carteira: { nome: string }
}

interface Relatorio {
  resumo: {
    totalReceitas: number
    totalDespesas: number
    saldo: number
    economia: number
  }
  porCategoria: Array<{
    nome: string
    cor: string
    valor: number
    percentual: number
  }>
}

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const [transacoes, setTransacoes] = useState<Transacao[]>([])
  const [relatorio, setRelatorio] = useState<Relatorio | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') {
      redirect('/login')
    }
  }, [status])

  useEffect(() => {
    if (session?.user?.id) {
      fetchData()
    }
  }, [session])

  const fetchData = async () => {
    try {
      const [transacoesRes, relatorioRes] = await Promise.all([
        fetch('/api/transacoes?limit=5'),
        fetch('/api/relatorios')
      ])

      const transacoesData = await transacoesRes.json()
      const relatorioData = await relatorioRes.json()

      setTransacoes(transacoesData.slice(0, 5))
      setRelatorio(relatorioData)
    } catch (error) {
      console.error('Erro ao carregar dados:', error)
    } finally {
      setLoading(false)
    }
  }

  if (status === 'loading' || loading) {
    return (
      <DashboardLayout>
        <div className="space-y-6 animate-pulse">
          <div className="h-8 w-48 bg-gray-200 rounded-lg" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-32 bg-gray-200 rounded-xl" />
            ))}
          </div>
          <div className="h-96 bg-gray-200 rounded-xl" />
        </div>
      </DashboardLayout>
    )
  }

  const dataPorCategoria = relatorio?.porCategoria.reduce((acc, cat) => {
    const key = cat.nome.toLowerCase().replace(/né[cç]/, '').replace(/./, c => c)
    if (cat.nome.includes('Fisiológic')) acc['fisiologicas'] = { valor: cat.valor, percentual: cat.percentual }
    else if (cat.nome.includes('Segur')) acc['seguranca'] = { valor: cat.valor, percentual: cat.percentual }
    else if (cat.nome.includes('Social')) acc['social'] = { valor: cat.valor, percentual: cat.percentual }
    else if (cat.nome.includes('Estima')) acc['estima'] = { valor: cat.valor, percentual: cat.percentual }
    else if (cat.nome.includes('Autorrealiz')) acc['autorrealizacao'] = { valor: cat.valor, percentual: cat.percentual }
    return acc
  }, {} as Record<string, { valor: number; percentual: number }>) || {}

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">
              Olá, {session?.user?.name || 'Usuário'}
            </h1>
            <p className="text-gray-500 mt-1">
              Resumo das suas finanças este mês
            </p>
          </div>
          <Link href="/adicionar">
            <Button>
              <span className="hidden sm:inline">Nova transação</span>
              <span className="sm:hidden">+</span>
            </Button>
          </Link>
        </div>

        {/* Cards de resumo */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Receitas</p>
                  <p className="text-lg font-bold text-emerald-600">
                    {formatCurrency(relatorio?.resumo.totalReceitas || 0)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
                  <TrendingDown className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Despesas</p>
                  <p className="text-lg font-bold text-gray-900">
                    {formatCurrency(relatorio?.resumo.totalDespesas || 0)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                  <Wallet className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Saldo</p>
                  <p className={`text-lg font-bold ${(relatorio?.resumo.saldo || 0) >= 0 ? 'text-gray-900' : 'text-red-500'}`}>
                    {formatCurrency(relatorio?.resumo.saldo || 0)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                  <PiggyBank className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Economia</p>
                  <p className="text-lg font-bold text-amber-600">
                    {relatorio?.resumo.economia || 0}%
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Pirâmide de Maslow */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Pirâmide de Gastos
                </h2>
                <p className="text-sm text-gray-500">
                  Visualize seus gastos pela hierarquia de Maslow
                </p>
              </div>
              <Link href="/relatorios">
                <Button variant="ghost" size="sm">
                  Ver mais
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <MaslowPyramid data={dataPorCategoria} />
          </CardContent>
        </Card>

        {/* Últimas transações */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Últimas Transações
                </h2>
                <p className="text-sm text-gray-500">
                  Suas atividades recentes
                </p>
              </div>
              <Link href="/transacoes">
                <Button variant="ghost" size="sm">
                  Ver todas
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {transacoes.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500 mb-4">
                  Nenhuma transação registrada ainda
                </p>
                <Link href="/adicionar">
                  <Button>
                    Adicionar primeira transação
                  </Button>
                </Link>
              </div>
            ) : (
              transacoes.map(transacao => (
                <TransactionCard
                  key={transacao.id}
                  transacao={transacao}
                />
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
