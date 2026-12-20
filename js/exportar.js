const PRINTABLE_HEIGHT_MM = 273;
const CSS_PIXELS_PER_MM = 96 / 25.4;

function fitResumeToPage() {
  const resume = document.querySelector('#resume-for-print');
  if (!resume) return;

  resume.style.transform = 'none';
  resume.style.height = 'auto';
  const contentHeight = resume.scrollHeight;
  if (contentHeight <= 0) return;

  const maximumHeight = PRINTABLE_HEIGHT_MM * CSS_PIXELS_PER_MM;
  const scale = Math.min(1, maximumHeight / contentHeight);
  resume.style.transformOrigin = 'top left';
  resume.style.transform = `scale(${scale})`;
  resume.style.height = `${Math.ceil(contentHeight * scale)}px`;
}

function resetResumeLayout() {
  const resume = document.querySelector('#resume-for-print');
  if (!resume) return;

  resume.style.removeProperty('transform');
  resume.style.removeProperty('transform-origin');
  resume.style.removeProperty('height');
}

window.addEventListener('beforeprint', fitResumeToPage);
window.addEventListener('afterprint', resetResumeLayout);

/** Open the browser print dialog; the user can save the A4 page as PDF. */
export function printResume() {
  const resume = document.querySelector('#resume-for-print');
  if (!resume?.textContent.trim()) return;
  window.print();
}
