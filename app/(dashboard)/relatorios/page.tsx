'use client'

import { useEffect, useState, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { redirect } from 'next/navigation'
import { 
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, Legend 
} from 'recharts'
import { DashboardLayout } from '@/components/ui/DashboardLayout'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Select } from '@/components/ui/Select'
import { formatCurrency } from '@/lib/utils'
import { CATEGORIAS_MASLOW } from '@/lib/constants'
import { ChevronLeft, ChevronRight, TrendingUp, TrendingDown, Wallet, PiggyBank } from 'lucide-react'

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
  mensal: Array<{
    mes: string
    receitas: number
    despesas: number
  }>
}

export default function RelatoriosPage() {
  const { data: session, status } = useSession()
  const [relatorio, setRelatorio] = useState<Relatorio | null>(null)
  const [loading, setLoading] = useState(true)
  const [mes, setMes] = useState(new Date().getMonth() + 1)
  const [ano, setAno] = useState(new Date().getFullYear())

  useEffect(() => {
    if (status === 'unauthenticated') {
      redirect('/login')
    }
  }, [status])

  const fetchRelatorio = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/relatorios?mes=${mes}&ano=${ano}`)
      const data = await res.json()
      setRelatorio(data)
    } catch (error) {
      console.error('Erro ao carregar relatório:', error)
    } finally {
      setLoading(false)
    }
  }, [mes, ano])

  useEffect(() => {
    if (session?.user?.id) {
      fetchRelatorio()
    }
  }, [session, fetchRelatorio])

  const meses = [
    { value: '1', label: 'Janeiro' },
    { value: '2', label: 'Fevereiro' },
    { value: '3', label: 'Março' },
    { value: '4', label: 'Abril' },
    { value: '5', label: 'Maio' },
    { value: '6', label: 'Junho' },
    { value: '7', label: 'Julho' },
    { value: '8', label: 'Agosto' },
    { value: '9', label: 'Setembro' },
    { value: '10', label: 'Outubro' },
    { value: '11', label: 'Novembro' },
    { value: '12', label: 'Dezembro' }
  ]

  const anos = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i)

  const prevMonth = () => {
    if (mes === 1) {
      setMes(12)
      setAno(a => a - 1)
    } else {
      setMes(m => m - 1)
    }
  }

  const nextMonth = () => {
    if (mes === 12) {
      setMes(1)
      setAno(a => a + 1)
    } else {
      setMes(m => m + 1)
    }
  }

  if (status === 'loading' || loading) {
    return (
      <DashboardLayout>
        <div className="space-y-6 animate-pulse">
          <div className="h-8 w-48 bg-gray-200 rounded-lg" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="h-80 bg-gray-200 rounded-xl" />
            <div className="h-80 bg-gray-200 rounded-xl" />
          </div>
        </div>
      </DashboardLayout>
    )
  }

  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ name: string; value: number; payload: { percent: number } }> }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border border-gray-100">
          <p className="font-medium text-gray-900">{payload[0].name}</p>
          <p className="text-sm text-gray-600">
            {formatCurrency(payload[0].value)} ({Math.round(payload[0].payload.percent * 100)}%)
          </p>
        </div>
      )
    }
    return null
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-in">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">
              Relatórios
            </h1>
            <p className="text-gray-500 mt-1">
              Análise detalhada das suas finanças
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={prevMonth}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <Select
              options={meses}
              value={mes.toString()}
              onChange={(e) => setMes(parseInt(e.target.value))}
              className="w-32"
            />
            <Select
              options={anos.map(a => ({ value: a.toString(), label: a.toString() }))}
              value={ano.toString()}
              onChange={(e) => setAno(parseInt(e.target.value))}
              className="w-24"
            />
            <button
              onClick={nextMonth}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Resumo */}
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

        {/* Gráficos */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Gráfico de Pizza - Por categoria */}
          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold text-gray-900">
                Gastos por Categoria
              </h2>
              <p className="text-sm text-gray-500">
                Pirâmide de Maslow
              </p>
            </CardHeader>
            <CardContent>
              {relatorio?.porCategoria && relatorio.porCategoria.some(c => c.valor > 0) ? (
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={relatorio.porCategoria.filter(c => c.valor > 0)}
                        dataKey="valor"
                        nameKey="nome"
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={2}
                        label={({ name, percent }) => `${name}: ${((percent ?? 0) * 100).toFixed(0)}%`}
                        labelLine={false}
                      >
                        {relatorio.porCategoria.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.cor} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-72 flex items-center justify-center">
                  <p className="text-gray-500">Sem gastos registrados neste mês</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Gráfico de Barras - Evolução mensal */}
          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold text-gray-900">
                Evolução Mensal
              </h2>
              <p className="text-sm text-gray-500">
                Últimos 6 meses
              </p>
            </CardHeader>
            <CardContent>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={relatorio?.mensal || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="mes" tick={{ fontSize: 12 }} stroke="#9ca3af" />
                    <YAxis tick={{ fontSize: 12 }} stroke="#9ca3af" />
                    <Tooltip
                      formatter={(value) => formatCurrency(Number(value))}
                      contentStyle={{
                        backgroundColor: '#fff',
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px'
                      }}
                    />
                    <Legend />
                    <Bar dataKey="receitas" name="Receitas" fill="#10B981" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="despesas" name="Despesas" fill="#EF4444" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Detalhamento por categoria */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-gray-900">
              Detalhamento por Nível de Maslow
            </h2>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {relatorio?.porCategoria.map((cat) => {
                const catKey = Object.entries(CATEGORIAS_MASLOW).find(
                  ([_, c]) => c.nome === cat.nome
                )?.[0]
                const catData = catKey ? CATEGORIAS_MASLOW[catKey as keyof typeof CATEGORIAS_MASLOW] : null

                return (
                  <div key={cat.nome} className="flex items-center gap-4">
                    <div 
                      className="w-4 h-4 rounded-full shrink-0"
                      style={{ backgroundColor: cat.cor }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-gray-900">{cat.nome}</span>
                        <span className="text-sm text-gray-500">
                          {formatCurrency(cat.valor)} ({cat.percentual}%)
                        </span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${cat.percentual}%`,
                            backgroundColor: cat.cor
                          }}
                        />
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
