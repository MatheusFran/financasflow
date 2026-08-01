'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { redirect } from 'next/navigation'
import { User, Shield, Info } from 'lucide-react'
import { signOut } from 'next-auth/react'
import { DashboardLayout } from '@/components/ui/DashboardLayout'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Toast } from '@/components/ui/Toast'

export default function ConfiguracoesPage() {
  const { data: session, status } = useSession()
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  useEffect(() => {
    if (status === 'unauthenticated') {
      redirect('/login')
    }
  }, [status])

  if (status === 'loading') {
    return (
      <DashboardLayout>
        <div className="space-y-6 animate-pulse">
          <div className="h-8 w-48 bg-gray-200 rounded-lg" />
          <div className="h-48 bg-gray-200 rounded-xl" />
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-in">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">
            Configurações
          </h1>
          <p className="text-gray-500 mt-1">
            Gerencie sua conta e preferências
          </p>
        </div>

        {/* Perfil */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <User className="w-5 h-5 text-gray-600" />
              <h2 className="text-lg font-semibold text-gray-900">
                Perfil
              </h2>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              label="Nome"
              value={session?.user?.name || ''}
              disabled
              helperText="Entre em contato com suporte para alterar seu nome"
            />
            <Input
              label="Email"
              type="email"
              value={session?.user?.email || ''}
              disabled
            />
          </CardContent>
        </Card>

        {/* Segurança */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5 text-gray-600" />
              <h2 className="text-lg font-semibold text-gray-900">
                Segurança
              </h2>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">
              Para sua segurança, entre em contato com o suporte para alterar sua senha.
            </p>
            <Button variant="secondary" disabled>
              Alterar senha
            </Button>
          </CardContent>
        </Card>

        {/* Sobre */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <Info className="w-5 h-5 text-gray-600" />
              <h2 className="text-lg font-semibold text-gray-900">
                Sobre o FinanceFlow
              </h2>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-gray-600">
              <p>
                <strong>FinanceFlow</strong> é um sistema de gerenciamento de finanças pessoais 
                baseado na Pirâmide de Maslow.
              </p>
              <p>
                A Pirâmide de Maslow organiza as necessidades humanas em 5 níveis: 
                Fisiológicas, Segurança, Social, Estima e Autorrealização.
              </p>
              <p>
                Ao categorizar seus gastos seguindo essa hierarquia, você consegue 
                visualizar melhor para onde seu dinheiro está indo e identificar 
                oportunidades de economia.
              </p>
              <div className="pt-4 border-t border-gray-100">
                <p className="text-sm text-gray-500">
                  Versão 1.0.0 • Desenvolvido com Next.js e SQLite
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sair */}
        <Card className="border-red-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-gray-900">
                  Sair da conta
                </h3>
                <p className="text-sm text-gray-500">
                  Você será redirecionado para a página de login
                </p>
              </div>
              <Button
                variant="danger"
                onClick={() => signOut({ callbackUrl: '/login' })}
              >
                Sair
              </Button>
            </div>
          </CardContent>
        </Card>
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
