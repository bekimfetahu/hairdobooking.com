import { NextResponse } from 'next/server';
import laravelApp from '@/services/laravelApp';

export async function GET() {
  try {
    const res = await laravelApp.get('owner/legal-documents');
    return NextResponse.json(res.data, { status: res.status });
  } catch (err) {
    const status = err?.response?.status || 500;
    const data = err?.response?.data || { message: 'Owner legal documents proxy error' };
    return NextResponse.json(data, { status });
  }
}
