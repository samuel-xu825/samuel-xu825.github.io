const citations = document.querySelectorAll('.pub-citation');

// Older browsers and embedded views may not expose the Clipboard API.
async function copyCitation(details, code) {
  try {
    await navigator.clipboard.writeText(code.textContent);
    return true;
  } catch {
    details.open = true;
    const selection = window.getSelection();
    selection.selectAllChildren(code);
    if (document.execCommand?.('copy')) {
      selection.removeAllRanges();
      return true;
    }
    return false;
  }
}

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
    const copied = await copyCitation(details, code);
    button.textContent = copied ? 'Copied!' : 'Copy manually';
    reset = setTimeout(() => { button.textContent = 'Copy BibTeX'; }, 3000);
  });
  details.after(button);
}

const download = document.createElement('a');
download.className = 'page-action';
download.textContent = 'Download all citations (.bib)';
download.download = 'sheng-an-xu-publications.bib';
const bib = Array.from(citations, item => item.querySelector('code').textContent).join('\n\n');
download.href = 'data:application/x-bibtex;charset=utf-8,' + encodeURIComponent(bib + '\n');
document.querySelector('.page-heading').append(download);
