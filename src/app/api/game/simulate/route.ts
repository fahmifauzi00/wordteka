import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { username, comment } = await req.json();
    if (!comment || typeof comment !== 'string') {
      return NextResponse.json({ success: false, error: 'Comment is required' }, { status: 400 });
    }
    const name = username || 'TestUser';
    globalThis.__gameEngine.processComment(
      name.toLowerCase().replace(/\s/g, ''),
      name,
      '',
      comment
    );
    globalThis.__io.emit('tiktok:comment', {
      uniqueId: name.toLowerCase().replace(/\s/g, ''),
      nickname: name,
      comment,
    });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
