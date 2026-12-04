import { NextResponse } from 'next/server';
import laravelApp from '@/services/laravelApp';

// Proxy for a single active legal document by slug, e.g. privacy-policy, terms-and-conditions.
export async function GET(req, { params }) {
  const { slug } = await params;
  try {
    const res = await laravelApp.get(`client/legal-documents/${encodeURIComponent(slug)}`, {
      params: { audience: 'client' },
    });
    // Laravel returns { data: { ...document } } — unwrap to return the inner object
    const payload = res.data?.data ?? res.data;
    return NextResponse.json(payload, { status: res.status });
  } catch (err) {
    const status = err?.response?.status || 500;
    const data = err?.response?.data || { message: 'Legal document proxy error' };
    return NextResponse.json(data, { status });
  }
}
