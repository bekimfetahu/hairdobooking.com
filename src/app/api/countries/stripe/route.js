import { NextResponse } from 'next/server';
import laravelApp from '@/services/laravelApp';

export async function GET() {
  try {
    const response = await laravelApp.get('countries/stripe-supported');
    const payload = response.data?.data ?? response.data;

    return NextResponse.json(payload, { status: response.status });
  } catch (error) {
    const status = error?.response?.status || 500;
    const data = error?.response?.data || { message: 'Unable to load Stripe countries.' };

    return NextResponse.json(data, { status });
  }
}
