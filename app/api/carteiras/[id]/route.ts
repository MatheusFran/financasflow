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

    const carteira = await prisma.carteira.findUnique({
      where: { id }
    })

    if (!carteira || carteira.userId !== session.user.id) {
      return NextResponse.json(
        { error: 'Carteira não encontrada' },
        { status: 404 }
      )
    }

    const carteiraAtualizada = await prisma.carteira.update({
      where: { id },
      data: {
        nome: data.nome,
        tipo: data.tipo,
        saldo: parseFloat(data.saldo),
        icone: data.icone || null
      }
    })

    return NextResponse.json(carteiraAtualizada)
  } catch (error) {
    console.error('Erro ao atualizar carteira:', error)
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

    const carteira = await prisma.carteira.findUnique({
      where: { id }
    })

    if (!carteira || carteira.userId !== session.user.id) {
      return NextResponse.json(
        { error: 'Carteira não encontrada' },
        { status: 404 }
      )
    }

    await prisma.carteira.delete({ where: { id } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Erro ao excluir carteira:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}
