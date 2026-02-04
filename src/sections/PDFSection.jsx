import React from "react";

export default function PDFSection({ title, page }) {
  const pdfUrl = process.env.PUBLIC_URL + `/manual.pdf#page=${page}`;

  return (
    <div>
      <h2 className="text-3xl font-bold text-green-800 mb-4">{title}</h2>
      <p className="mb-4 text-sm text-gray-600">Página {page} do Manual Completo.</p>

      <div className="border rounded shadow bg-white" style={{ height: '70vh' }}>
        <iframe src={pdfUrl} title={title} width="100%" height="100%" />
      </div>

      <div className="mt-4 text-right">
        <a href={pdfUrl} target="_blank" rel="noopener noreferrer" className="text-green-700 underline hover:text-green-900">Abrir em nova aba →</a>
      </div>
    </div>
  );
}
