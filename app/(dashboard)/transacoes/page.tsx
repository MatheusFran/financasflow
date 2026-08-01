'use client'

import { useEffect, useState, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { redirect } from 'next/navigation'
import { Search, Filter, Trash2 } from 'lucide-react'
import { DashboardLayout } from '@/components/ui/DashboardLayout'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { TransactionCard } from '@/components/dashboard/TransactionCard'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Modal } from '@/components/ui/Modal'
import { Toast } from '@/components/ui/Toast'
import { CATEGORIAS_MASLOW, TIPO_TRANSACAO, TIPOS_RECORRENCIA } from '@/lib/constants'
import { formatCurrency } from '@/lib/utils'

interface Carteira {
  id: string
  nome: string
  tipo: string
}

interface Transacao {
  id: string
  descricao: string
  valor: number
  tipo: string
  categoria: string
  subcategoria: string | null
  data: string
  recorrencia: string
  observacoes: string | null
  carteiraId: string
  carteira: { nome: string }
}

export default function TransacoesPage() {
  const { data: session, status } = useSession()
  const [transacoes, setTransacoes] = useState<Transacao[]>([])
  const [carteiras, setCarteiras] = useState<Carteira[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filtroTipo, setFiltroTipo] = useState('')
  const [filtroCategoria, setFiltroCategoria] = useState('')
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)
  const [deleteModal, setDeleteModal] = useState<{ open: boolean; transacao: Transacao | null }>({ open: false, transacao: null })

  useEffect(() => {
    if (status === 'unauthenticated') {
      redirect('/login')
    }
  }, [status])

  const fetchData = useCallback(async () => {
    try {
      const params = new URLSearchParams()
      if (filtroTipo) params.set('tipo', filtroTipo)
      if (filtroCategoria) params.set('categoria', filtroCategoria)

      const [transacoesRes, carteirasRes] = await Promise.all([
        fetch(`/api/transacoes?${params.toString()}`),
        fetch('/api/carteiras')
      ])

      const transacoesData = await transacoesRes.json()
      const carteirasData = await carteirasRes.json()

      setTransacoes(transacoesData)
      setCarteiras(carteirasData)
    } catch (error) {
      console.error('Erro ao carregar dados:', error)
    } finally {
      setLoading(false)
    }
  }, [filtroTipo, filtroCategoria])

  useEffect(() => {
    if (session?.user?.id) {
      fetchData()
    }
  }, [session, fetchData])

  const handleDelete = async () => {
    if (!deleteModal.transacao) return

    try {
      const res = await fetch(`/api/transacoes/${deleteModal.transacao.id}`, {
        method: 'DELETE'
      })

      if (res.ok) {
        setToast({ message: 'Transação excluída com sucesso', type: 'success' })
        fetchData()
      } else {
        setToast({ message: 'Erro ao excluir transação', type: 'error' })
      }
    } catch {
      setToast({ message: 'Erro ao excluir transação', type: 'error' })
    } finally {
      setDeleteModal({ open: false, transacao: null })
    }
  }

  const transacoesFiltradas = transacoes.filter(t =>
    t.descricao.toLowerCase().includes(search.toLowerCase())
  )

  const totalReceitas = transacoesFiltradas
    .filter(t => t.tipo === 'receita')
    .reduce((acc, t) => acc + t.valor, 0)

  const totalDespesas = transacoesFiltradas
    .filter(t => t.tipo === 'despesa')
    .reduce((acc, t) => acc + t.valor, 0)

  if (status === 'loading' || loading) {
    return (
      <DashboardLayout>
        <div className="space-y-6 animate-pulse">
          <div className="h-8 w-48 bg-gray-200 rounded-lg" />
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="h-20 bg-gray-200 rounded-xl" />
            ))}
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-in">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">
            Transações
          </h1>
          <p className="text-gray-500 mt-1">
            Gerencie todas as suas movimentações
          </p>
        </div>

        {/* Filtros */}
        <Card>
          <CardContent className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Buscar transação..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <Select
                options={[
                  { value: '', label: 'Todos os tipos' },
                  { value: 'receita', label: 'Receitas' },
                  { value: 'despesa', label: 'Despesas' }
                ]}
                value={filtroTipo}
                onChange={(e) => setFiltroTipo(e.target.value)}
              />
              <Select
                options={[
                  { value: '', label: 'Todas as categorias' },
                  ...Object.entries(CATEGORIAS_MASLOW).map(([key, cat]) => ({
                    value: key,
                    label: cat.nome
                  }))
                ]}
                value={filtroCategoria}
                onChange={(e) => setFiltroCategoria(e.target.value)}
              />
              <div className="flex items-center gap-2 text-sm">
                <span className="text-gray-500">Total:</span>
                <span className="font-semibold text-emerald-600">
                  +{formatCurrency(totalReceitas)}
                </span>
                <span className="font-semibold text-gray-900">
                  -{formatCurrency(totalDespesas)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Lista de transações */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                {transacoesFiltradas.length} transação(ões)
              </h2>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {transacoesFiltradas.length === 0 ? (
              <div className="text-center py-12">
                <Filter className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">
                  {search || filtroTipo || filtroCategoria
                    ? 'Nenhuma transação encontrada com os filtros aplicados'
                    : 'Nenhuma transação registrada'}
                </p>
              </div>
            ) : (
              transacoesFiltradas.map(transacao => (
                <TransactionCard
                  key={transacao.id}
                  transacao={transacao}
                  onDelete={() => setDeleteModal({ open: true, transacao })}
                />
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Modal de confirmação de exclusão */}
      <Modal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, transacao: null })}
        title="Excluir transação"
        size="sm"
      >
        <p className="text-gray-600 mb-6">
          Tem certeza que deseja excluir a transação "{deleteModal.transacao?.descricao}"?
          Esta ação não pode ser desfeita.
        </p>
        <div className="flex gap-3">
          <Button
            variant="secondary"
            className="flex-1"
            onClick={() => setDeleteModal({ open: false, transacao: null })}
          >
            Cancelar
          </Button>
          <Button
            variant="danger"
            className="flex-1"
            onClick={handleDelete}
          >
            <Trash2 className="w-4 h-4" />
            Excluir
          </Button>
        </div>
      </Modal>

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
