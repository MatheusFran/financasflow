import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { CATEGORIAS_MASLOW } from '@/lib/constants'

export async function GET(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const mes = searchParams.get('mes')
    const ano = searchParams.get('ano')

    const now = new Date()
    const targetMes = mes ? parseInt(mes) - 1 : now.getMonth()
    const targetAno = ano ? parseInt(ano) : now.getFullYear()

    const startDate = new Date(targetAno, targetMes, 1)
    const endDate = new Date(targetAno, targetMes + 1, 0, 23, 59, 59)

    const transacoes = await prisma.transacao.findMany({
      where: {
        userId: session.user.id,
        data: { gte: startDate, lte: endDate }
      }
    })

    // Calcular totais
    const totalReceitas = transacoes
      .filter(t => t.tipo === 'receita')
      .reduce((acc, t) => acc + t.valor, 0)

    const totalDespesas = transacoes
      .filter(t => t.tipo === 'despesa')
      .reduce((acc, t) => acc + t.valor, 0)

    // Calcular por categoria
    const porCategoria: Record<string, { total: number; count: number }> = {}
    
    transacoes
      .filter(t => t.tipo === 'despesa')
      .forEach(t => {
        if (!porCategoria[t.categoria]) {
          porCategoria[t.categoria] = { total: 0, count: 0 }
        }
        porCategoria[t.categoria].total += t.valor
        porCategoria[t.categoria].count += 1
      })

    // Montar dados para gráfico
    const dadosGrafico = Object.entries(CATEGORIAS_MASLOW).map(([key, cat]) => ({
      nome: cat.nome,
      cor: cat.cor,
      valor: porCategoria[key]?.total || 0,
      percentual: totalDespesas > 0 
        ? Math.round(((porCategoria[key]?.total || 0) / totalDespesas) * 100)
        : 0
    }))

    // Dados mensais (últimos 6 meses)
    const dadosMensais = []
    for (let i = 5; i >= 0; i--) {
      const mesData = new Date(targetAno, targetMes - i, 1)
      const mesFim = new Date(targetAno, targetMes - i + 1, 0, 23, 59, 59)
      
      const transacoesMes = await prisma.transacao.findMany({
        where: {
          userId: session.user.id,
          data: { gte: mesData, lte: mesFim }
        }
      })

      dadosMensais.push({
        mes: mesData.toLocaleDateString('pt-BR', { month: 'short' }),
        receitas: transacoesMes.filter(t => t.tipo === 'receita').reduce((acc, t) => acc + t.valor, 0),
        despesas: transacoesMes.filter(t => t.tipo === 'despesa').reduce((acc, t) => acc + t.valor, 0)
      })
    }

    return NextResponse.json({
      resumo: {
        totalReceitas,
        totalDespesas,
        saldo: totalReceitas - totalDespesas,
        economia: totalReceitas > 0 
          ? Math.round(((totalReceitas - totalDespesas) / totalReceitas) * 100)
          : 0
      },
      porCategoria: dadosGrafico,
      mensal: dadosMensais
    })
  } catch (error) {
    console.error('Erro ao buscar relatórios:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}
