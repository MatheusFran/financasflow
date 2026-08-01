import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const tipo = searchParams.get('tipo')
    const categoria = searchParams.get('categoria')
    const carteiraId = searchParams.get('carteiraId')
    const mes = searchParams.get('mes')
    const ano = searchParams.get('ano')

    const where: Record<string, unknown> = { userId: session.user.id }

    if (tipo) where.tipo = tipo
    if (categoria) where.categoria = categoria
    if (carteiraId) where.carteiraId = carteiraId
    if (mes && ano) {
      const startDate = new Date(parseInt(ano), parseInt(mes) - 1, 1)
      const endDate = new Date(parseInt(ano), parseInt(mes), 0, 23, 59, 59)
      where.data = { gte: startDate, lte: endDate }
    }

    const transacoes = await prisma.transacao.findMany({
      where,
      include: { carteira: true },
      orderBy: { data: 'desc' }
    })

    return NextResponse.json(transacoes)
  } catch (error) {
    console.error('Erro ao buscar transações:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const data = await request.json()

    const transacao = await prisma.transacao.create({
      data: {
        descricao: data.descricao,
        valor: parseFloat(data.valor),
        tipo: data.tipo,
        categoria: data.categoria,
        subcategoria: data.subcategoria || null,
        data: new Date(data.data),
        recorrencia: data.recorrencia || 'unico',
        observacoes: data.observacoes || null,
        userId: session.user.id,
        carteiraId: data.carteiraId
      }
    })

    // Atualizar saldo da carteira
    const carteira = await prisma.carteira.findUnique({
      where: { id: data.carteiraId }
    })

    if (carteira) {
      const novoSaldo = data.tipo === 'receita'
        ? carteira.saldo + parseFloat(data.valor)
        : carteira.saldo - parseFloat(data.valor)
      
      await prisma.carteira.update({
        where: { id: data.carteiraId },
        data: { saldo: novoSaldo }
      })
    }

    return NextResponse.json(transacao)
  } catch (error) {
    console.error('Erro ao criar transação:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}
