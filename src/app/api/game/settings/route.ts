import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json(globalThis.__gameEngine.getState().settings);
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    globalThis.__gameEngine.updateSettings(body);
    return NextResponse.json({ success: true, settings: globalThis.__gameEngine.getState().settings });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
