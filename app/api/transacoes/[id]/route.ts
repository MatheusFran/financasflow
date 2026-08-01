import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const { id } = await params
    const data = await request.json()

    // Verificar se a transação pertence ao usuário
    const transacaoExistente = await prisma.transacao.findUnique({
      where: { id },
      include: { carteira: true }
    })

    if (!transacaoExistente || transacaoExistente.userId !== session.user.id) {
      return NextResponse.json(
        { error: 'Transação não encontrada' },
        { status: 404 }
      )
    }

    // Reverter saldo antigo
    const carteiraAntiga = await prisma.carteira.findUnique({
      where: { id: transacaoExistente.carteiraId }
    })

    if (carteiraAntiga) {
      const saldoRevertido = transacaoExistente.tipo === 'receita'
        ? carteiraAntiga.saldo - transacaoExistente.valor
        : carteiraAntiga.saldo + transacaoExistente.valor
      
      await prisma.carteira.update({
        where: { id: transacaoExistente.carteiraId },
        data: { saldo: saldoRevertido }
      })
    }

    // Atualizar transação
    const transacao = await prisma.transacao.update({
      where: { id },
      data: {
        descricao: data.descricao,
        valor: parseFloat(data.valor),
        tipo: data.tipo,
        categoria: data.categoria,
        subcategoria: data.subcategoria || null,
        data: new Date(data.data),
        recorrencia: data.recorrencia || 'unico',
        observacoes: data.observacoes || null,
        carteiraId: data.carteiraId
      }
    })

    // Aplicar novo saldo
    const carteiraNova = await prisma.carteira.findUnique({
      where: { id: data.carteiraId }
    })

    if (carteiraNova) {
      const novoSaldo = data.tipo === 'receita'
        ? carteiraNova.saldo + parseFloat(data.valor)
        : carteiraNova.saldo - parseFloat(data.valor)
      
      await prisma.carteira.update({
        where: { id: data.carteiraId },
        data: { saldo: novoSaldo }
      })
    }

    return NextResponse.json(transacao)
  } catch (error) {
    console.error('Erro ao atualizar transação:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const { id } = await params

    // Verificar se a transação pertence ao usuário
    const transacao = await prisma.transacao.findUnique({
      where: { id },
      include: { carteira: true }
    })

    if (!transacao || transacao.userId !== session.user.id) {
      return NextResponse.json(
        { error: 'Transação não encontrada' },
        { status: 404 }
      )
    }

    // Reverter saldo
    if (transacao.carteira) {
      const novoSaldo = transacao.tipo === 'receita'
        ? transacao.carteira.saldo - transacao.valor
        : transacao.carteira.saldo + transacao.valor
      
      await prisma.carteira.update({
        where: { id: transacao.carteiraId },
        data: { saldo: novoSaldo }
      })
    }

    await prisma.transacao.delete({ where: { id } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Erro ao excluir transação:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}
