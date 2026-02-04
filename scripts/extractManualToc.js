/*
  Script para extrair o sumário (TOC) do PDF `public/manual.pdf`.
  Gera:
    - `src/generated/manualToc.json` com array de { id, title, page }
    - arquivos Markdown em `docs/` com link para a página do PDF (manual.pdf#page=X)

  Uso: `node scripts/extractManualToc.js`
  Dependências: pdfjs-dist
*/

const fs = require('fs');
const path = require('path');
const pdfjsLib = require('pdfjs-dist/legacy/build/pdf.js');

// Tenta carregar createCanvas do pacote 'canvas' (node-canvas). Se não estiver disponível, segue sem gerar imagens
let createCanvas;
try {
  ({ createCanvas } = require('canvas'));
} catch (e) {
  console.warn('Aviso: módulo `canvas` não disponível — imagens não serão geradas. Instale `canvas` e dependências nativas (cairo, pkg-config, etc.) para habilitar imagens.');
}

const inputPdf = path.join(__dirname, '..', 'public', 'manual.pdf');
const outJson = path.join(__dirname, '..', 'src', 'generated', 'manualToc.json');
const docsDir = path.join(__dirname, '..', 'public', 'manualPages');
const imagesDir = path.join(__dirname, '..', 'public', 'manualPages', 'images');

function slugify(text) {
  const s = text
    .toString()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9\-]/g, '')
    .replace(/\-+/g, '-')
    .replace(/^-+|-+$/g, '');
  return s || `section-${Date.now()}`;
}

(async () => {
  if (!fs.existsSync(inputPdf)) {
    console.error('Arquivo PDF não encontrado em', inputPdf);
    process.exit(1);
  }

  if (!fs.existsSync(path.dirname(outJson))) {
    fs.mkdirSync(path.dirname(outJson), { recursive: true });
  }

  if (!fs.existsSync(docsDir)) {
    fs.mkdirSync(docsDir, { recursive: true });
  }

  if (createCanvas && !fs.existsSync(imagesDir)) {
    fs.mkdirSync(imagesDir, { recursive: true });
  }

  const data = new Uint8Array(fs.readFileSync(inputPdf));
  const loadingTask = pdfjsLib.getDocument({ data });
  const pdf = await loadingTask.promise;

  console.log('Número de páginas:', pdf.numPages);

  const toc = [];

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();
    const strings = content.items.map((it) => it.str);
    const text = strings.join('\n');

    // Heurística: linhas com numeração '1.' ou totalmente em CAPS e curtas
    const lines = text.split(/\n+/).map((l) => l.trim()).filter(Boolean);

    for (const line of lines) {
      // Tenta detectar linhas de sumário com número de página no final
      // Ex: "Como realizar o check-in no sistema?........ 5"
      const tocMatch = line.match(/^(.*?)\.{2,}\s*(\d+)$/) || line.match(/^(.*\S)\s+(\d+)$/);

      let title = null;
      let targetPage = null;

      if (tocMatch) {
        title = tocMatch[1].trim().replace(/[\.\s]+$/g, '');
        // remove numeracao final se sobra
        title = title.replace(/\s+\d+$/,'').replace(/\.+$/,'').trim();
        targetPage = parseInt(tocMatch[2], 10);
      } else {
        // Heurística fallback: linhas com numeração ou ALL CAPS
        const numbered = /^\d+(?:[\.\d]*)\s+.+/.test(line);
        const allCaps = line.length <= 80 && /[A-ZÀ-Ÿ]/.test(line) && line === line.toUpperCase();

        if (numbered) {
          title = line.replace(/^\d+\.*\s*/, '').trim();
        } else if (allCaps) {
          title = line.trim();
        }
      }

      if (title) {
        // Filtrar ruído: manter títulos mais significativos
        const wordCount = title.split(/\s+/).filter(Boolean).length;
        const isMain = wordCount >= 3 || /^\d/.test(title) || /\?$/.test(title) || /FAQ/i.test(title);
        if (title.length >= 3 && isMain) {
          const id = slugify(title);
          const pageForEntry = targetPage || pageNum;

          if (!toc.find((t) => t.title === title)) {
            toc.push({ id, title, page: pageForEntry });
          }
        }
      }
    }
  }

  // Salva JSON
  fs.writeFileSync(outJson, JSON.stringify(toc, null, 2));
  console.log('Gerado:', outJson);

  // Cria arquivos markdown em public/manualPages/ com trecho extraído da página
  for (const [index, item] of toc.entries()) {
    const safeId = item.id || `section-${index + 1}`;
    const filePath = path.join(docsDir, `${safeId}.md`);

    let mdBody = '';
    try {
      const page = await pdf.getPage(item.page);
      const content = await page.getTextContent();
      // Reconstroi linhas usando quebras naturais observadas
      const rawLines = content.items.map((it) => it.str || '').map((s) => s.replace(/\u00AD/g, '')).filter(Boolean);
      // Junta linhas com quebras quando necessário e agrupa em linhas maiores
      const joined = rawLines.join('\n');
      const lines = joined.split(/\n+/).map((l) => l.trim()).filter(Boolean);

      // Heurísticas para identificar headings e listas
      const parts = [];
      let currentPara = [];

      function flushPara() {
        if (currentPara.length === 0) return;
        parts.push({ type: 'p', content: currentPara.join(' ') });
        currentPara = [];
      }

      for (let i = 0; i < lines.length; i++) {
        const l = lines[i];
        const short = l.length < 60;
        const allCaps = /[A-ZÀ-Ÿ]/.test(l) && l === l.toUpperCase();
        const endsColon = /:$/.test(l);
        const numberedHeading = /^\d+\.?\s+/.test(l);
        const bullet = /^[•\-*+\u2022]\s+/.test(l) || /^\d+\)/.test(l);

        if (bullet) {
          // flush pending paragraph
          flushPara();
          // collect consecutive bullets
          let j = i;
          const items = [];
          while (j < lines.length && (/^[•\-*+\u2022]\s+/.test(lines[j]) || /^\d+\)/.test(lines[j]))) {
            items.push(lines[j].replace(/^[•\-*+\u2022]\s+/, '').replace(/^\d+\)\s*/, '').trim());
            j++;
          }
          parts.push({ type: 'ul', items });
          i = j - 1;
          continue;
        }

        if ((short && allCaps) || endsColon || numberedHeading) {
          // treat as heading
          flushPara();
          let heading = l.replace(/^\d+\.?\s*/, '').replace(/\.+$/, '').trim();
          parts.push({ type: 'h2', content: heading });
          continue;
        }

        // otherwise accumulate as paragraph lines
        currentPara.push(l);
      }
      flushPara();

      // build markdown body
      for (const p of parts) {
        if (p.type === 'h2') {
          mdBody += `## ${p.content}\n\n`;
        } else if (p.type === 'ul') {
          mdBody += p.items.map((it) => `- ${it}`).join('\n') + '\n\n';
        } else {
          mdBody += `${p.content}\n\n`;
        }
      }

      // fallback: take short excerpt if nothing extracted
      if (!mdBody.trim()) {
        const strings = content.items.map((it) => it.str).filter(Boolean);
        const pageText = strings.join(' ').replace(/\s+/g, ' ').trim();
        let cut = pageText.slice(0, 1200);
        const lastPeriod = cut.lastIndexOf('.');
        if (lastPeriod > 80) cut = cut.slice(0, lastPeriod + 1);
        mdBody = cut ? `## Conteúdo extraído\n\n${cut}\n\n` : '';
      }
    } catch (e) {
      // ignore
    }

    // tenta renderizar a página como imagem (se createCanvas estiver disponível)
    let imageRel = null;
    if (createCanvas) {
      try {
        const pageForImage = await pdf.getPage(item.page);
        const vp = pageForImage.getViewport({ scale: 1 });
        const desiredWidth = 1000; // px, ajustável
        const scale = desiredWidth / vp.width;
        const renderViewport = pageForImage.getViewport({ scale });
        const canvas = createCanvas(renderViewport.width, renderViewport.height);
        const context = canvas.getContext('2d');
        const renderContext = { canvasContext: context, viewport: renderViewport };
        await pageForImage.render(renderContext).promise;
        const imgPath = path.join(imagesDir, `${safeId}.png`);
        const buffer = canvas.toBuffer('image/png');
        fs.writeFileSync(imgPath, buffer);
        imageRel = `/manualPages/images/${safeId}.png`;
      } catch (e) {
        console.warn('Não foi possível renderizar imagem para', item.title, e && e.message ? e.message : e);
      }
    }

    const md = `# ${item.title}\n\n` +
               `**Página ${item.page}** — [Abrir no PDF](/manual.pdf#page=${item.page})\n\n` +
               (imageRel ? `![Página ${item.page}](${imageRel})\n\n` : '') +
               (mdBody ? mdBody : `*Conteúdo não extraído.*\n\n`) +
               `---\n\nFonte: manual.pdf\n`;

    fs.writeFileSync(filePath, md);
  }
  console.log('Arquivos MD gerados em', docsDir);
})();
