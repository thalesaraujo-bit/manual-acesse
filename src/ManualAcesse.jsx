import React, { useState } from "react";

// Apenas PDF TOC
import manualToc from "./generated/manualToc.json";
import ManualPage from "./sections/ManualPage";

// Componente PDF viewer
function PDFViewer() {
  return (
    <div>
      <h2 className="text-3xl font-bold text-green-800 mb-4">
        Manual Completo - Versão PDF
      </h2>

      <p className="mb-4 text-lg">
        Abaixo está o manual oficial completo, exatamente como no arquivo
        original. Você pode rolar, ampliar ou abrir em nova aba.
      </p>

      <div className="border rounded shadow bg-white" style={{ height: "85vh" }}>
        <iframe
          src={process.env.PUBLIC_URL + "/manual.pdf"}
          title="Manual Acesse PDF"
          width="100%"
          height="100%"
        />
      </div>

      <div className="mt-4 text-right">
        <a
          href={process.env.PUBLIC_URL + "/manual.pdf"}
          target="_blank"
          rel="noopener noreferrer"
          className="text-green-700 underline hover:text-green-900"
        >
          Abrir em nova aba →
        </a>
      </div>
    </div>
  );
}

export default function ManualAcesse() {
  // botão de visão completa do PDF
  const fullPdfId = "pdf";
  const [section, setSection] = useState(fullPdfId);

  // Apenas as seções do PDF
  const pdfSections = (manualToc || []).map((m) => ({ id: m.id, name: m.title, page: m.page }));

  return (
    <div className="flex h-screen bg-gray-100">

      {/* SIDEBAR */}
      <aside className="w-72 bg-white shadow-lg border-r p-5 overflow-y-auto">
        <h1 className="text-2xl font-bold text-green-700 mb-6">
          Manual Acesse
        </h1>

        <nav className="space-y-2">
          <button
            onClick={() => setSection(fullPdfId)}
            className={`w-full text-left p-3 rounded-md font-medium transition ${section === fullPdfId ? "bg-green-600 text-white" : "bg-gray-200 hover:bg-gray-300"}`}
          >
            Manual Completo (PDF)
          </button>

          <div className="mt-4 border-t pt-3">
            <div className="text-sm font-semibold text-gray-700 mb-2">Seções do Manual (PDF)</div>
            <div className="space-y-1">
              {pdfSections.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setSection(p.id)}
                  className={`w-full text-left text-sm p-2 rounded-md transition ${section === p.id ? "bg-green-600 text-white" : "bg-gray-100 hover:bg-gray-200"}`}
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>
        </nav>
      </aside>

      {/* ÁREA PRINCIPAL */}
      <main className="flex-1 p-8 overflow-y-auto">

        {/* Visão completa do PDF */}
        {section === fullPdfId && <PDFViewer />}

        {/* Entradas do PDF (página específica) as páginas renderizadas */}
        {pdfSections.map((p) => (
          section === p.id && <ManualPage key={p.id} id={p.id} title={p.name} page={p.page} />
        ))}

      </main>
    </div>
  );
}
