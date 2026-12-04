import { NextResponse } from 'next/server';
import laravelApp from '@/services/laravelApp';

// Proxy for the public bundle of active legal documents (privacy policy, terms, etc.),
// used by client components such as the footer and the terms acceptance modal.
export async function GET(req) {
  try {
    const res = await laravelApp.get('client/legal-documents', {
      params: { audience: 'client' },
    });
    return NextResponse.json(res.data, { status: res.status });
  } catch (err) {
    const status = err?.response?.status || 500;
    const data = err?.response?.data || { message: 'Legal documents proxy error' };
    return NextResponse.json(data, { status });
  }
}
