import React, { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function ManualPage({ id, title, page }) {
  const [md, setMd] = useState(null);
  const [loading, setLoading] = useState(true);
  const mdPath = `/manualPages/${id}.md`;

  useEffect(() => {
    let canceled = false;
    setLoading(true);
    fetch(mdPath)
      .then((res) => {
        if (!res.ok) throw new Error('Not found');
        return res.text();
      })
      .then((text) => {
        if (!canceled) setMd(text);
      })
      .catch(() => {
        if (!canceled) setMd('# Conteúdo não disponível\n\nEste tópico não tem conteúdo convertido do PDF.');
      })
      .finally(() => !canceled && setLoading(false));

    return () => (canceled = true);
  }, [id, mdPath]);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-green-800">{title}</h2>
        <a
          href={process.env.PUBLIC_URL + `/manual.pdf#page=${page}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-green-700 underline"
        >
          Abrir no PDF (página {page}) →
        </a>
      </div>

      <div className="bg-white border rounded p-6 shadow mb-6">
        {loading ? (
          <div className="text-gray-500">Carregando...</div>
        ) : (
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{md}</ReactMarkdown>
        )}
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-2">Visualizar página do PDF</h3>
        <div className="border rounded shadow" style={{ height: '60vh' }}>
          <iframe src={process.env.PUBLIC_URL + `/manual.pdf#page=${page}`} title={title} width="100%" height="100%" />
        </div>
      </div>
    </div>
  );
}
