---
layout: page
title: CV
permalink: /cv/
---
<div class="pf-cv">
<div class="pf-cv-frame">
<div id="pf-cv-view" data-pdf="{{ '/assets/resume.pdf' | relative_url }}"></div>
</div>
<p class="pf-cv-actions"><span class="pf-cv-wrap pf-cv-get"><a class="pf-btn" href="{{ '/assets/resume.pdf' | relative_url }}" download>Take one to go <i class="fas fa-download"></i></a><a class="pf-cv-pop" href="{{ '/assets/resume.pdf' | relative_url }}" download tabindex="-1" aria-hidden="true"><span style="background-image:url('{{ '/assets/img/cvpreview.png' | relative_url }}')"></span></a></span></p>
</div>
{% include pf-bend.html %}
<script type="module">
  import * as pdfjs from 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs';
  pdfjs.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs';
  const box = document.getElementById('pf-cv-view');
  try {
    const pdf = await pdfjs.getDocument(box.dataset.pdf).promise;
    const width = box.clientWidth;
    for (let n = 1; n <= pdf.numPages; n++) {
      const page = await pdf.getPage(n);
      const scale = width / page.getViewport({ scale: 1 }).width;
      const viewport = page.getViewport({ scale: scale * (window.devicePixelRatio || 1) });
      const canvas = document.createElement('canvas');
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      await page.render({ canvasContext: canvas.getContext('2d'), viewport: viewport, background: 'rgba(0,0,0,0)' }).promise;
      const ctx = canvas.getContext('2d');
      const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const d = img.data;      box.appendChild(canvas);
      for (let i = 0; i < d.length; i += 4) {
        const low = Math.min(d[i], d[i + 1], d[i + 2]);
        const high = Math.max(d[i], d[i + 1], d[i + 2]);
        const a = 255 - low;
        const isLink = d[i + 2] - d[i] > 12;   /* bluish pixels */
        const isText = !isLink && (high - low < 60 || high < 140);
        if (isLink) {
          d[i] = 228; d[i + 1] = 161; d[i + 2] = 73;
        } else {
          for (let c = 0; c < 3; c++) {
            d[i + c] = isText ? 230 : (a ? 255 - (255 - d[i + c]) * 255 / a : 0);
          }
        }
        d[i + 3] = d[i + 3] / 255 * (isText || isLink ? Math.min(255, a * 1.25) : a);
      }
      ctx.putImageData(img, 0, 0);
            const sheet = document.createElement('div');
      sheet.className = 'pf-cv-page';
      sheet.appendChild(canvas);
      for (const link of await page.getAnnotations()) {
        if (link.subtype !== 'Link' || !link.url) continue;
        const [x1, y1, x2, y2] = viewport.convertToViewportRectangle(link.rect);
        const el = document.createElement('a');
        el.href = link.url;
        el.setAttribute('aria-label', link.url.replace('mailto:', ''));
                if (link.url.startsWith('mailto:')) {
          el.className = 'pf-copy';
          el.dataset.copy = link.url.slice(7).split('?')[0].toLowerCase();
        } else {
          el.target = '_blank';
          el.rel = 'noopener';
        }
        el.style.left = Math.min(x1, x2) / viewport.width * 100 + '%';
        el.style.top = Math.min(y1, y2) / viewport.height * 100 + '%';
        el.style.width = Math.abs(x2 - x1) / viewport.width * 100 + '%';
        el.style.height = Math.abs(y2 - y1) / viewport.height * 100 + '%';
        sheet.appendChild(el);
      }
      box.appendChild(sheet);
    }
  } catch (e) {
    console.error(e);
    box.textContent = 'CV:t kunde inte visas. Ladda ner det istället.';
  }
  box.parentElement.classList.add('is-ready');
</script>