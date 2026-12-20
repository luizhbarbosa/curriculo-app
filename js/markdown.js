const HTML_ESCAPES = Object.freeze({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
});

/** Escape untrusted text before adding any app-generated markup. */
export function escapeHtml(text) {
  if (typeof text !== 'string') {
    throw new TypeError('O conteúdo Markdown deve ser um texto.');
  }

  return text.replace(/[&<>"']/g, (character) => HTML_ESCAPES[character]);
}

function formatInline(escapedText) {
  return escapedText.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
}

/** Convert a small safe subset of Markdown to HTML. */
export function markdownToHtml(markdown) {
  const lines = escapeHtml(markdown).replace(/\r\n?/g, '\n').split('\n');
  const blocks = [];
  let paragraphLines = [];
  let listItems = [];

  function flushParagraph() {
    if (paragraphLines.length === 0) return;
    blocks.push(`<p>${paragraphLines.map(formatInline).join('<br>')}</p>`);
    paragraphLines = [];
  }

  function flushList() {
    if (listItems.length === 0) return;
    blocks.push(`<ul>${listItems.map((item) => `<li>${formatInline(item)}</li>`).join('')}</ul>`);
    listItems = [];
  }

  for (const line of lines) {
    if (line.trim() === '') {
      flushParagraph();
      flushList();
      continue;
    }

    const heading = /^(#{1,6})\s+(.+)$/.exec(line);
    if (heading) {
      flushParagraph();
      flushList();
      const level = heading[1].length;
      blocks.push(`<h${level}>${formatInline(heading[2])}</h${level}>`);
      continue;
    }

    const listItem = /^\s*-\s+(.+)$/.exec(line);
    if (listItem) {
      flushParagraph();
      listItems.push(listItem[1]);
      continue;
    }

    flushList();
    paragraphLines.push(line);
  }

  flushParagraph();
  flushList();
  return blocks.join('\n');
}
