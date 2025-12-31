interface PasteResponse {
  content: string;
}

async function fetchPaste(id: string): Promise<PasteResponse | null> {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_BASE_URL}/api/pastes/${id}`,
    { cache: "no-store" }
  );
  if (!res.ok) return null;
  return res.json();
}

export default async function PastePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params; 

  const paste = await fetchPaste(id);
  if (!paste) {
    return <h1>404 – Paste not found</h1>;
  }

  return (
    <main>
      <pre style={{ whiteSpace: "pre-wrap" }}>{paste.content}</pre>
    </main>
  );
}
