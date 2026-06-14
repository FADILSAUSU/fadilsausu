import { NextRequest, NextResponse } from 'next/server'
import { analyzePlagiarism } from '@/lib/plagiarism-engine'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { text } = body

    if (!text || typeof text !== 'string') {
      return NextResponse.json(
        { error: 'Text is required' },
        { status: 400 }
      )
    }

    if (text.trim().length < 20) {
      return NextResponse.json(
        { error: 'Text must be at least 20 characters long' },
        { status: 400 }
      )
    }

    const result = analyzePlagiarism(text)

    return NextResponse.json(result)
  } catch {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
