import { categoryIcons, icon } from './art.js';
import { terminalCategories, terminalCategory } from './shop-view.js';
import { esc, euro } from './shared.js';
import { formattedTerms, standLabel } from './terms.js';
import { projectNotice, PROJECT_QR } from './site-chrome.js';

const documents = {
  terms: {title: 'Nutzungshinweise', filename: 'KoSTbar-Nutzungshinweise-A4.html'},
  privacy: {title: 'Datenschutzerklärung', filename: 'KoSTbar-Datenschutzerklaerung-A4.html'},
  prices: {title: 'Preisliste', filename: 'KoSTbar-Preisliste-A4.html'},
};

const priceNotice = 'Die Preise gelten bei direkter Barzahlung sowie bei Kauf und Zahlung am KoSTbar-Terminal. ' +
  'Die Nutzung von KoSTbar ist freiwillig - es gelten die aktuelle Datenschutzerklärung und Nutzungshinweise.';

export function termsPrintDate(version, now = new Date()) {
  const published = /^(\d{4})(\d{2})(\d{2})-[a-f0-9]{6}$/i.exec(version);
  if (published) return published.slice(1).join('-');
  return printToday(now);
}

export function printToday(now = new Date()) {
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(now);
}

function takeContact(text) {
  const lines = text.split(/\r?\n/);
  const start = lines.findIndex(line => /^##\s+Kontakt bei Rückfragen\s*$/i.test(line.trim()));
  if (start === -1) return {body: text, contact: ''};
  const next = lines.findIndex((line, i) => i > start && /^##\s/.test(line.trim()));
  const end = next === -1 ? lines.length : next;
  return {body: [...lines.slice(0, start), '', ...lines.slice(end)].join('\n'),
    contact: lines.slice(start, end).join('\n')};
}

function priceCards(products) {
  const groups = Object.entries(terminalCategories).map(([key, label]) => ({key, label,
    items: products.filter(product => terminalCategory(product.category) === key),
  })).filter(group => group.items.length);
  const largest = groups.reduce((best, group, i) => group.items.length > groups[best].items.length ? i : best, 0);
  return groups.map(({key, label, items}, i) => {
    // In the fallback layout, fill the row occupied by the largest card and any unpaired card beside it.
    const wide = i === largest || (i === largest - 1 && largest % 2 === 1) ||
      (i === groups.length - 1 && (i - largest) % 2 === 1);
    return `
    <section class="price-card" data-category="${key}"${wide ? ' data-wide' : ''} aria-labelledby="price-${key}">
      <h2 id="price-${key}"><span>${icon(categoryIcons[key], 18)}</span>${esc(label)}</h2>
      <ul>${items.map(product => `<li><span>${esc(product.name)}</span><strong>${esc(euro(product.cents))}</strong></li>`).join('')}</ul>
    </section>`;
  }).join('');
}

export function renderPrintDocument(template, {kind, text = '', date, projectQr, terminal, products = []}) {
  const type = documents[kind];
  const prices = kind === 'prices';
  if (!type || (!prices && !text.trim())) throw new Error('Gib zuerst den Text für den Ausdruck ein.');
  if (prices && !products.length) throw new Error('Dieser Verkaufspunkt hat keine Produkte im Sortiment.');
  const {body, contact} = kind === 'terms' ? takeContact(text) : {body: text, contact: ''};
  const draft = kind === 'privacy' && /\[\s*EINTRAGEN\s*:/i.test(text);
  const note = draft ? '## Vor Veröffentlichung\nMarkierte Betreiberangaben ergänzen und mit der Fassung am Terminal abgleichen.' : contact;
  const content = formattedTerms(body).replace(/\[\s*EINTRAGEN\s*:[^\]<]*\]/gi,
    match => '<span class="placeholder">' + match + '</span>');
  const policyFooter = note ? '<footer class="print-footer" data-editable contenteditable="plaintext-only">' +
    formattedTerms(note) + '</footer>' : '';
  const values = {
    TITLE: esc(type.title),
    DATE: esc((draft ? 'Vorlage · ' : '') + standLabel(date)),
    DOCUMENT_CLASS: prices ? 'price-list' : 'policy-document',
    EDITABLE: prices ? '' : 'data-editable contenteditable="plaintext-only"',
    SITE: prices ? esc(terminal) : '',
    CONTENT: prices ? priceCards(products) : content,
    FOOTER: prices ? `<footer class="price-footer">${esc(priceNotice)}</footer>` : policyFooter,
    PROJECT: kind === 'terms'
      ? projectNotice({print: true, qrSource: 'data:image/svg+xml,' + encodeURIComponent(projectQr)})
      : '',
    FILENAME: type.filename,
  };
  return {filename: type.filename, html: template.replace(/@@(TITLE|DATE|DOCUMENT_CLASS|EDITABLE|SITE|CONTENT|FOOTER|PROJECT|FILENAME)@@/g,
    (_, key) => values[key])};
}

export async function downloadPrintDocument(data) {
  const [template, qr] = await Promise.all([
    fetch('/static/print-document.html', {signal: AbortSignal.timeout(5000)}),
    data.kind === 'terms' ? fetch(PROJECT_QR, {signal: AbortSignal.timeout(5000)}) : null,
  ]);
  if (!template.ok || (qr && !qr.ok)) throw new Error('Die Druckvorlage konnte nicht geladen werden.');
  const {filename, html} = renderPrintDocument(await template.text(), {...data, projectQr: await qr?.text()});
  const url = URL.createObjectURL(new Blob([html], {type: 'text/html;charset=utf-8'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
