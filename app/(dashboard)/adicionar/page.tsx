'use client'

import { useEffect, useState, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { DashboardLayout } from '@/components/ui/DashboardLayout'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Toast } from '@/components/ui/Toast'
import { CATEGORIAS_MASLOW, TIPO_TRANSACAO, TIPOS_RECORRENCIA } from '@/lib/constants'
import { formatDateInput } from '@/lib/utils'

interface Carteira {
  id: string
  nome: string
  tipo: string
}

export default function AdicionarPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [carteiras, setCarteiras] = useState<Carteira[]>([])
  const [loading, setLoading] = useState(false)
  const [carteirasLoading, setCarteirasLoading] = useState(true)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)
  
  const [form, setForm] = useState({
    descricao: '',
    valor: '',
    tipo: 'despesa',
    categoria: 'fisiologicas',
    subcategoria: '',
    data: formatDateInput(new Date()),
    recorrencia: 'unico',
    carteiraId: '',
    observacoes: ''
  })

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  const fetchCarteiras = useCallback(async () => {
    try {
      const res = await fetch('/api/carteiras')
      const data = await res.json()
      setCarteiras(data)
      if (data.length > 0 && !form.carteiraId) {
        setForm(prev => ({ ...prev, carteiraId: data[0].id }))
      }
    } catch (error) {
      console.error('Erro ao carregar carteiras:', error)
    } finally {
      setCarteirasLoading(false)
    }
  }, [form.carteiraId])

  useEffect(() => {
    if (session?.user?.id) {
      fetchCarteiras()
    }
  }, [session, fetchCarteiras])

  const subcategorias = CATEGORIAS_MASLOW[form.categoria as keyof typeof CATEGORIAS_MASLOW]?.subcategorias || []

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch('/api/transacoes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      })

      if (res.ok) {
        setToast({ message: 'Transação adicionada com sucesso!', type: 'success' })
        setTimeout(() => {
          router.push('/transacoes')
        }, 1500)
      } else {
        const data = await res.json()
        setToast({ message: data.error || 'Erro ao adicionar transação', type: 'error' })
      }
    } catch {
      setToast({ message: 'Erro ao adicionar transação', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  if (status === 'loading' || carteirasLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-in">
        <div className="flex items-center gap-4">
          <Link 
            href="/transacoes"
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </Link>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">
              Nova Transação
            </h1>
            <p className="text-gray-500 mt-1">
              Adicione uma receita ou despesa
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Tipo de transação */}
          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold text-gray-900">
                Tipo de Transação
              </h2>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setForm(prev => ({ ...prev, tipo: 'despesa' }))}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    form.tipo === 'despesa'
                      ? 'border-red-500 bg-red-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <p className={`text-lg font-semibold ${form.tipo === 'despesa' ? 'text-red-600' : 'text-gray-900'}`}>
                    Despesa
                  </p>
                  <p className="text-sm text-gray-500">Gasto ou pagamento</p>
                </button>
                <button
                  type="button"
                  onClick={() => setForm(prev => ({ ...prev, tipo: 'receita' }))}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    form.tipo === 'receita'
                      ? 'border-emerald-500 bg-emerald-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <p className={`text-lg font-semibold ${form.tipo === 'receita' ? 'text-emerald-600' : 'text-gray-900'}`}>
                    Receita
                  </p>
                  <p className="text-sm text-gray-500">Entrada de dinheiro</p>
                </button>
              </div>
            </CardContent>
          </Card>

          {/* Detalhes */}
          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold text-gray-900">
                Detalhes
              </h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Descrição"
                  value={form.descricao}
                  onChange={(e) => setForm(prev => ({ ...prev, descricao: e.target.value }))}
                  placeholder="Ex: Almoço no restaurante"
                  required
                />
                <Input
                  label="Valor (R$)"
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.valor}
                  onChange={(e) => setForm(prev => ({ ...prev, valor: e.target.value }))}
                  placeholder="0,00"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select
                  label="Categoria (Maslow)"
                  value={form.categoria}
                  onChange={(e) => setForm(prev => ({ 
                    ...prev, 
                    categoria: e.target.value,
                    subcategoria: ''
                  }))}
                  options={Object.entries(CATEGORIAS_MASLOW).map(([key, cat]) => ({
                    value: key,
                    label: cat.nome
                  }))}
                />
                <Select
                  label="Subcategoria"
                  value={form.subcategoria}
                  onChange={(e) => setForm(prev => ({ ...prev, subcategoria: e.target.value }))}
                  options={[
                    { value: '', label: 'Selecione...' },
                    ...subcategorias.map(sub => ({ value: sub, label: sub }))
                  ]}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Data"
                  type="date"
                  value={form.data}
                  onChange={(e) => setForm(prev => ({ ...prev, data: e.target.value }))}
                  required
                />
                <Select
                  label="Recorrência"
                  value={form.recorrencia}
                  onChange={(e) => setForm(prev => ({ ...prev, recorrencia: e.target.value }))}
                  options={Object.entries(TIPOS_RECORRENCIA).map(([key, label]) => ({
                    value: key,
                    label
                  }))}
                />
              </div>

              <Select
                label="Carteira"
                value={form.carteiraId}
                onChange={(e) => setForm(prev => ({ ...prev, carteiraId: e.target.value }))}
                options={carteiras.map(c => ({ value: c.id, label: c.nome }))}
                required
              />

              <Input
                label="Observações (opcional)"
                value={form.observacoes}
                onChange={(e) => setForm(prev => ({ ...prev, observacoes: e.target.value }))}
                placeholder="Informações adicionais..."
              />
            </CardContent>
          </Card>

          {/* Botões */}
          <div className="flex gap-4">
            <Link href="/transacoes" className="flex-1">
              <Button variant="secondary" className="w-full">
                Cancelar
              </Button>
            </Link>
            <Button
              type="submit"
              className="flex-1"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Salvando...
                </>
              ) : (
                'Adicionar Transação'
              )}
            </Button>
          </div>
        </form>
      </div>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </DashboardLayout>
  )
}
