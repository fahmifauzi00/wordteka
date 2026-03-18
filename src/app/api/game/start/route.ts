import { NextResponse } from 'next/server';

export async function POST() {
  try {
    globalThis.__gameEngine.startRound();
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
