const citations = document.querySelectorAll('.pub-citation');

for (const details of citations) {
  const code = details.querySelector('code');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'pub-copy';
  button.setAttribute('aria-live', 'polite');
  button.textContent = 'Copy BibTeX';
  let reset;
  button.addEventListener('click', async () => {
    clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(code.textContent);
      button.textContent = 'Copied';
    } catch {
      // A browser may deny clipboard access. Leave the citation selected for manual copying.
      details.open = true;
      window.getSelection().selectAllChildren(code);
      button.textContent = 'Select Copy in your browser';
    }
    reset = setTimeout(() => { button.textContent = 'Copy BibTeX'; }, 3000);
  });
  details.closest('article').querySelector('.pub-links').append(button);
}

const download = document.createElement('a');
download.className = 'page-action';
download.textContent = 'Download all citations (.bib)';
download.download = 'sheng-an-xu-publications.bib';
const bib = Array.from(citations, item => item.querySelector('code').textContent).join('\n\n');
download.href = 'data:application/x-bibtex;charset=utf-8,' + encodeURIComponent(bib + '\n');
document.querySelector('.page-heading').append(download);
