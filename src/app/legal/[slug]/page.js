import PageShell from '@/components/layouts/PageShell';
import { sendRequest } from '@/services/sendRequest';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function LegalDocumentPage({ params }) {
  const { slug } = await params;

  let document = null;
  try {
    document = await sendRequest({
      method: 'get',
      access_type: 'laravelApp',
      api: `client/legal-documents/${slug}`,
      data: { audience: 'client' },
    });
  } catch (err) {
    // If the server-side fetch fails, render the page and let it fall back gracefully below
    document = null;
  }

  const documentObj = document?.data ?? document;

  if (!documentObj?.content) {
    notFound();
  }

  const title = documentObj?.title || slug;
  const content = documentObj?.content || '';
  const effectiveFrom = documentObj?.effective_from;

  return (
    <PageShell
      title={title}
      description={effectiveFrom ? `Effective from ${new Date(effectiveFrom).toLocaleDateString()}` : undefined}
    >
      <div className="policy-body prose max-w-none" dangerouslySetInnerHTML={{ __html: content }} />
    </PageShell>
  );
}
