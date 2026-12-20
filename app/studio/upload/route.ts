import { NextResponse } from 'next/server'
import { STUDIO_ENABLED, saveImage } from '@/lib/studio/posts'

// Pasted and dropped images. A route handler rather than a server action, because
// server actions cap request bodies at 1 MB.
export async function POST(request: Request) {
  if (!STUDIO_ENABLED) return new NextResponse('Not found', { status: 404 })

  const form = await request.formData()
  const slug = String(form.get('slug') ?? '')
  const file = form.get('file')
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'No image in the request.' }, { status: 400 })
  }

  try {
    const src = saveImage(slug, file.name, file.type, Buffer.from(await file.arrayBuffer()))
    return NextResponse.json({ src })
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 400 })
  }
}
