'use client'

import { useEffect, useState, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { redirect } from 'next/navigation'
import { Plus, Wallet as WalletIcon } from 'lucide-react'
import { DashboardLayout } from '@/components/ui/DashboardLayout'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Modal } from '@/components/ui/Modal'
import { Toast } from '@/components/ui/Toast'
import { WalletCard } from '@/components/dashboard/WalletCard'
import { TIPOS_CARTEIRA } from '@/lib/constants'
import { formatCurrency } from '@/lib/utils'

interface Carteira {
  id: string
  nome: string
  tipo: string
  saldo: number
}

export default function CarteirasPage() {
  const { data: session, status } = useSession()
  const [carteiras, setCarteiras] = useState<Carteira[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)
  
  const [form, setForm] = useState({
    nome: '',
    tipo: 'carteira_digital',
    saldo: '0'
  })

  useEffect(() => {
    if (status === 'unauthenticated') {
      redirect('/login')
    }
  }, [status])

  const fetchCarteiras = useCallback(async () => {
    try {
      const res = await fetch('/api/carteiras')
      const data = await res.json()
      setCarteiras(data)
    } catch (error) {
      console.error('Erro ao carregar carteiras:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (session?.user?.id) {
      fetchCarteiras()
    }
  }, [session, fetchCarteiras])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const res = await fetch('/api/carteiras', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      })

      if (res.ok) {
        setToast({ message: 'Carteira criada com sucesso!', type: 'success' })
        setModalOpen(false)
        setForm({ nome: '', tipo: 'carteira_digital', saldo: '0' })
        fetchCarteiras()
      } else {
        setToast({ message: 'Erro ao criar carteira', type: 'error' })
      }
    } catch {
      setToast({ message: 'Erro ao criar carteira', type: 'error' })
    }
  }

  if (status === 'loading' || loading) {
    return (
      <DashboardLayout>
        <div className="space-y-6 animate-pulse">
          <div className="h-8 w-48 bg-gray-200 rounded-lg" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-40 bg-gray-200 rounded-xl" />
            ))}
          </div>
        </div>
      </DashboardLayout>
    )
  }

  const saldoTotal = carteiras.reduce((acc, c) => acc + c.saldo, 0)

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">
              Carteiras
            </h1>
            <p className="text-gray-500 mt-1">
              Gerencie suas contas e carteiras
            </p>
          </div>
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="w-4 h-4" />
            Nova Carteira
          </Button>
        </div>

        {/* Saldo total */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center">
                  <WalletIcon className="w-7 h-7 text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 uppercase tracking-wide">
                    Saldo Total
                  </p>
                  <p className={`text-3xl font-bold ${saldoTotal >= 0 ? 'text-gray-900' : 'text-red-500'}`}>
                    {formatCurrency(saldoTotal)}
                  </p>
                </div>
              </div>
              <p className="text-sm text-gray-500">
                {carteiras.length} carteira(s)
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Lista de carteiras */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {carteiras.map(carteira => (
            <WalletCard
              key={carteira.id}
              carteira={carteira}
            />
          ))}
          {carteiras.length === 0 && (
            <div className="col-span-full">
              <Card>
                <CardContent className="p-12 text-center">
                  <WalletIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 mb-4">
                    Nenhuma carteira cadastrada ainda
                  </p>
                  <Button onClick={() => setModalOpen(true)}>
                    <Plus className="w-4 h-4" />
                    Criar primeira carteira
                  </Button>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>

      {/* Modal de criação */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Nova Carteira"
        size="sm"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Nome"
            value={form.nome}
            onChange={(e) => setForm(prev => ({ ...prev, nome: e.target.value }))}
            placeholder="Ex: Nubank, PicPay, Cofrinho"
            required
          />
          <Select
            label="Tipo"
            value={form.tipo}
            onChange={(e) => setForm(prev => ({ ...prev, tipo: e.target.value }))}
            options={Object.entries(TIPOS_CARTEIRA).map(([key, tipo]) => ({
              value: key,
              label: tipo.nome
            }))}
          />
          <Input
            label="Saldo inicial (R$)"
            type="number"
            step="0.01"
            value={form.saldo}
            onChange={(e) => setForm(prev => ({ ...prev, saldo: e.target.value }))}
            placeholder="0,00"
          />
          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="secondary"
              className="flex-1"
              onClick={() => setModalOpen(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" className="flex-1">
              Criar
            </Button>
          </div>
        </form>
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
