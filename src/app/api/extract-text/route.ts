import { NextRequest, NextResponse } from 'next/server'
import mammoth from 'mammoth'

async function parsePdf(buffer: Buffer): Promise<string> {
  // Dynamic import to avoid pdf-parse loading test file at build time
  const pdfParse = (await import('pdf-parse')).default
  const data = await pdfParse(buffer)
  return data.text
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File | null

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })
    }

    const fileName = file.name.toLowerCase()
    const buffer = Buffer.from(await file.arrayBuffer())
    let text = ''

    if (fileName.endsWith('.pdf')) {
      text = await parsePdf(buffer)
    } else if (fileName.endsWith('.docx')) {
      const result = await mammoth.extractRawText({ buffer })
      text = result.value
    } else if (fileName.endsWith('.txt')) {
      text = buffer.toString('utf-8')
    } else {
      return NextResponse.json(
        { error: 'Unsupported file format. Please upload PDF, DOCX, or TXT files.' },
        { status: 400 }
      )
    }

    text = text.trim()

    if (text.length < 20) {
      return NextResponse.json(
        { error: 'Could not extract enough text from the file. Minimum 20 characters required.' },
        { status: 400 }
      )
    }

    return NextResponse.json({ text, fileName: file.name })
  } catch {
    return NextResponse.json(
      { error: 'Failed to process the file. Please try a different file.' },
      { status: 500 }
    )
  }
}
