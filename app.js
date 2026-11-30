const KEY = 'gen3dex-checked';
const IMG = (n) => `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${n}.png`;

const grid = document.getElementById('grid');
const countEl = document.getElementById('count');
const barFill = document.getElementById('bar-fill');
const searchEl = document.getElementById('search');
const emptyEl = document.getElementById('empty');
let filter = 'all';

function load() {
  try { return new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch { return new Set(); }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify([...checked])); } catch {}
}
const checked = load();
const total = DEX_NAMES.length;
document.getElementById('total').textContent = total;

const cards = DEX_NAMES.map((name, i) => {
  const no = DEX_START + i;
  const label = document.createElement('label');
  label.className = 'card';
  label.dataset.no = no;
  label.dataset.name = name;
  label.innerHTML = `
    <input type="checkbox" ${checked.has(no) ? 'checked' : ''}>
    <span class="no">#${String(no).padStart(3, '0')}</span>
    <span class="tick" aria-hidden="true"></span>
    <img src="${IMG(no)}" alt="${name}" loading="lazy" decoding="async">
    <span class="name">${name}</span>`;
  const box = label.querySelector('input');
  box.addEventListener('change', () => {
    box.checked ? checked.add(no) : checked.delete(no);
    label.classList.toggle('done', box.checked);
    save();
    update();
  });
  label.classList.toggle('done', box.checked);
  grid.appendChild(label);
  return label;
});

function update() {
  const n = checked.size;
  countEl.textContent = n;
  barFill.style.width = `${(n / total) * 100}%`;
  const q = searchEl.value.trim().replace(/^#/, '');
  let shown = 0;
  for (const c of cards) {
    const done = c.classList.contains('done');
    const okFilter = filter === 'all' || (filter === 'done' ? done : !done);
    const okSearch = !q || c.dataset.name.includes(q) || c.dataset.no.includes(q);
    const show = okFilter && okSearch;
    c.hidden = !show;
    if (show) shown++;
  }
  emptyEl.hidden = shown > 0;
}

searchEl.addEventListener('input', update);
document.querySelectorAll('.seg button').forEach((b) => b.addEventListener('click', () => {
  document.querySelectorAll('.seg button').forEach((x) => x.classList.toggle('on', x === b));
  filter = b.dataset.filter;
  update();
}));
document.getElementById('reset').addEventListener('click', () => {
  if (!checked.size || !confirm('確定要清除全部勾選嗎？')) return;
  checked.clear();
  save();
  cards.forEach((c) => { c.classList.remove('done'); c.querySelector('input').checked = false; });
  update();
});

update();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
