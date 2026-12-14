const citations = document.querySelectorAll('.pub-citation');

// Older browsers and embedded views may not expose the Clipboard API.
async function copyCitation(details, code) {
  try {
    await navigator.clipboard.writeText(code.textContent);
    return true;
  } catch {
    // Copy the source, since selecting a rendered grid can insert extra line breaks.
    const previousFocus = document.activeElement;
    const source = document.createElement('textarea');
    source.value = code.textContent;
    source.readOnly = true;
    source.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
    document.body.append(source);
    source.select();
    try {
      if (document.execCommand?.('copy')) return true;
    } catch {
      // The browser can also block legacy clipboard access.
    } finally {
      source.remove();
      previousFocus?.focus({ preventScroll: true });
    }
    details.open = true;
    code.textContent = source.value;
    window.getSelection().selectAllChildren(code);
    return false;
  }
}

// Wrap field values independently while preserving the exact text copied and downloaded.
function formatFields(code) {
  const lines = code.textContent.split('\n');
  code.replaceChildren();
  lines.forEach((line, index) => {
    if (index === 0) {
      const start = line.indexOf('{') + 1;
      code.append(line.slice(0, start), document.createElement('wbr'), line.slice(start));
      return;
    }
    code.append('\n');
    const match = line.match(/^( +\w+ += )(.*)$/);
    if (!match) {
      code.append(line);
      return;
    }
    const field = document.createElement('span');
    const key = document.createElement('span');
    const value = document.createElement('span');
    field.className = 'bib-field';
    key.className = 'bib-key';
    key.textContent = match[1];
    value.textContent = match[2];
    field.append(key, value);
    code.append(field);
  });
}

for (const details of citations) {
  const code = details.querySelector('code');
  formatFields(code);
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
