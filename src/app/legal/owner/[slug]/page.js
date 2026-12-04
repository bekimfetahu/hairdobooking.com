import PageShell from '@/components/layouts/PageShell';
import { sendRequest } from '@/services/sendRequest';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function OwnerLegalDocumentPage({ params }) {
  const { slug } = await params;

  let document = null;
  try {
    document = await sendRequest({
      method: 'get',
      access_type: 'laravelApp',
      api: `owner/legal-documents/${slug}`,
      data: {},
    });
  } catch (err) {
    document = null;
  }

  const documentObj = document?.data ?? document;
  if (!documentObj?.content) notFound();

  return (
    <PageShell
      title={documentObj.title || slug}
      description={documentObj.effective_from
        ? `Effective from ${new Date(documentObj.effective_from).toLocaleDateString()}`
        : undefined}
    >
      <div className="policy-body prose max-w-none" dangerouslySetInnerHTML={{ __html: documentObj.content }} />
    </PageShell>
  );
}
