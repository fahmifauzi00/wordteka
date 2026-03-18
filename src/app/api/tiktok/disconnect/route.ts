import { NextResponse } from 'next/server';

export async function POST() {
  try {
    await globalThis.__tiktokService.disconnect();
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
