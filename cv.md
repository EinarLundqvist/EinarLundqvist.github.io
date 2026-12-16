---
layout: page
title: CV
permalink: /cv/
---
<div class="pf-cv">
<link rel="modulepreload" href="https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs">
<link rel="modulepreload" href="https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs">
<link rel="preload" href="{{ '/assets/Einar Lundqvist CV.pdf' | relative_url }}" as="fetch" crossorigin>
<div class="pf-cv-frame">
<div id="pf-cv-view" data-pdf="{{ '/assets/Einar Lundqvist CV.pdf' | relative_url }}"></div>
</div>
<p class="pf-cv-actions"><span class="pf-cv-wrap pf-cv-get"><a class="pf-btn" href="{{ '/assets/Einar Lundqvist CV.pdf' | relative_url }}" download>Take one to go <i class="fas fa-download"></i></a><a class="pf-cv-pop" href="{{ '/assets/Einar Lundqvist CV.pdf' | relative_url }}" download tabindex="-1" aria-hidden="true"><span style="background-image:url('{{ '/assets/img/cvpreview.webp' | relative_url }}')"></span></a></span></p>
</div>
<p class="pf-cv-note">Enligt överenskommelsen mellan <strong>spelbranschen</strong> och <strong>The Game Assemblys</strong> praktikprogram får varken student eller företag ha kontakt med varandra angående praktik före 15 april 2027.<span class="pf-neon"> Eventuella praktikerbjudanden kan ges tidigast den 27 april.</span></p>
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
      await page.render({ canvasContext: canvas.getContext('2d'), viewport: viewport }).promise;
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
    box.textContent = window.pfT ? window.pfT('CV:t kunde inte visas. Ladda ner det istället.') : 'CV:t kunde inte visas. Ladda ner det istället.';
  }
  box.parentElement.classList.add('is-ready');
</script>

<script>
  window.addEventListener('load', () => {
    setTimeout(() => {
      document.querySelector('.pf-cv-get')?.classList.add('is-animated');
    }, 300);
  });
</script>