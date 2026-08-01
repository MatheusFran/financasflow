import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const carteiras = await prisma.carteira.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'asc' }
    })

    return NextResponse.json(carteiras)
  } catch (error) {
    console.error('Erro ao buscar carteiras:', error)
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

    const carteira = await prisma.carteira.create({
      data: {
        nome: data.nome,
        tipo: data.tipo,
        saldo: parseFloat(data.saldo) || 0,
        icone: data.icone || null,
        userId: session.user.id
      }
    })

    return NextResponse.json(carteira)
  } catch (error) {
    console.error('Erro ao criar carteira:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}
