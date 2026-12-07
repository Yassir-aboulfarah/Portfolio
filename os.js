document.documentElement.classList.add('js');

/* ---------- démarrage ---------- */
const boot = document.getElementById('boot');
const bootLines = [
  'YassirOS 2.0 (BTS SIO SLAM) — tty1', '',
  '[ OK ] Chargement du profil : Yassir Aboulfarah',
  '[ OK ] Montage de ~/projets (4 projets)',
  '[ OK ] Démarrage du service veille-rag.rss',
  '[ OK ] Connexion à github.com/Yassir-aboulfarah',
  '[ OK ] Session graphique prête', '',
  'Bienvenue. Tapez « help » dans le terminal.'
];
if (boot && !sessionStorageSafe('booted') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const pre = document.getElementById('boot-txt'); let i = 0;
  const t = setInterval(() => {
    pre.textContent += bootLines[i++] + '\n';
    if (i >= bootLines.length) { clearInterval(t); setTimeout(() => boot.classList.add('done'), 350); }
  }, 140);
  setSession('booted');
} else if (boot) boot.classList.add('done');

function sessionStorageSafe(k){ try { return sessionStorage.getItem(k); } catch(e){ return null; } }
function setSession(k){ try { sessionStorage.setItem(k, '1'); } catch(e){} }

/* ---------- horloge ---------- */
const clock = document.getElementById('clock');
const tick = () => { clock.textContent = new Date().toLocaleString('fr-FR', { weekday:'short', day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit' }); };
tick(); setInterval(tick, 30000);

/* ---------- fenêtres ---------- */
const mobile = () => matchMedia('(max-width:820px)').matches;
let z = 10, offset = 0;
const win = id => document.getElementById('w-' + id);

function focusWin(w) {
  document.querySelectorAll('.win.focus').forEach(x => x.classList.remove('focus'));
  w.classList.add('focus'); w.style.zIndex = ++z;
}
function openWin(id) {
  const w = win(id); if (!w) return false;
  if (mobile()) document.querySelectorAll('.win.open').forEach(x => { if (x !== w) x.classList.remove('open'); });
  if (!w.classList.contains('open')) {
    if (!w.dataset.placed && !mobile()) {
      w.style.left = (210 + offset) + 'px'; w.style.top = (18 + offset) + 'px';
      offset = (offset + 28) % 168; w.dataset.placed = 1;
    }
    w.classList.add('open');
  }
  focusWin(w); updateDock(); history.replaceState(null, '', '#' + id);
  return true;
}
function closeWin(w) { w.classList.remove('open', 'max'); updateDock(); }
function updateDock() {
  document.querySelectorAll('.dock button').forEach(b => b.classList.toggle('running', !!win(b.dataset.open)?.classList.contains('open')));
}

document.querySelectorAll('[data-open]').forEach(el => {
  el.addEventListener(el.classList.contains('icon') && !mobile() ? 'dblclick' : 'click', () => openWin(el.dataset.open));
  if (el.classList.contains('icon')) el.addEventListener('keydown', e => { if (e.key === 'Enter') openWin(el.dataset.open); });
});
document.querySelectorAll('.win').forEach(w => {
  w.addEventListener('mousedown', () => focusWin(w));
  w.querySelector('[data-close]').onclick = () => closeWin(w);
  w.querySelector('[data-min]').onclick = () => closeWin(w);
  w.querySelector('[data-max]').onclick = () => w.classList.toggle('max');
  const bar = w.querySelector('.win-bar');
  bar.addEventListener('dblclick', () => w.classList.toggle('max'));
  bar.addEventListener('mousedown', e => {
    if (mobile() || w.classList.contains('max') || e.target.closest('.dots')) return;
    const sx = e.clientX - w.offsetLeft, sy = e.clientY - w.offsetTop;
    const move = ev => { w.style.left = Math.max(0, ev.clientX - sx) + 'px'; w.style.top = Math.max(0, ev.clientY - sy) + 'px'; };
    const up = () => { removeEventListener('mousemove', move); removeEventListener('mouseup', up); };
    addEventListener('mousemove', move); addEventListener('mouseup', up);
  });
});

/* ---------- terminal ---------- */
const out = document.getElementById('term-out'), input = document.getElementById('term-in');
const apps = { profil:'Profil et projet pro', experiences:'Stages (KMS, Novarig)', projets:'4 projets avec fiches', competences:'Compétences, outils, certifications', formation:'Parcours scolaire', veille:'Veille RAG + flux RSS', reseaux:'GitHub et LinkedIn', conclusion:'Bilan et objectifs' };
const print = (html, cls) => { const d = document.createElement('div'); if (cls) d.className = cls; d.innerHTML = html; out.appendChild(d); out.parentElement.parentElement.scrollTop = 1e9; };
const cmds = {
  help: () => print('Commandes : <b>ls</b> · <b>open &lt;nom&gt;</b> (ou cd, cat) · <b>whoami</b> · <b>contact</b> · <b>cv</b> · <b>github</b> · <b>clear</b>'),
  ls: () => print(Object.entries(apps).map(([k, v]) => `<span class="ok">${k}</span> <span class="dim">— ${v}</span>`).join('<br>')),
  whoami: () => print('Yassir Aboulfarah — BTS SIO SLAM, Lycée Marie Curie (Marseille). Dev IA &amp; automatisation, stage chez KMS (janv. → mars 2027), recherche d\'alternance en Île-de-France dès septembre 2027. Objectif : Forward Deployed Engineer.'),
  contact: () => print('<a href="mailto:yassiraboulfarah12@gmail.com">yassiraboulfarah12@gmail.com</a> · <a href="https://www.linkedin.com/in/yassir-aboulfarah-7b1855335/" target="_blank" rel="noopener">LinkedIn</a>'),
  github: () => print('<a href="https://github.com/Yassir-aboulfarah" target="_blank" rel="noopener">github.com/Yassir-aboulfarah</a>'),
  cv: () => print('<a href="CV_Yassir_Aboulfarah.pdf" download>CV_Yassir_Aboulfarah.pdf</a>'),
  clear: () => { out.innerHTML = ''; },
  sudo: () => print('Permission refusée : principe du moindre privilège (voir projet TP5) 😉', 'err'),
};
function run(line) {
  print(`<span class="prompt">yassir@portfolio:~$</span> ${line.replace(/</g, '&lt;')}`);
  const [c, ...a] = line.trim().toLowerCase().split(/\s+/); if (!c) return;
  if (['open', 'cd', 'cat', 'xdg-open'].includes(c)) {
    const t = (a[0] || '').replace(/^~\/|\/$|\..*$/g, '');
    return openWin(t) ? print(`ouverture de ${t}…`, 'ok') : print(`${c}: ${a[0] || ''} : fichier introuvable (tape ls)`, 'err');
  }
  if (apps[c]) return openWin(c);
  (cmds[c] || (() => print(`${c} : commande introuvable. Tape <b>help</b>.`, 'err')))();
}
document.getElementById('term-form').addEventListener('submit', e => { e.preventDefault(); run(input.value); input.value = ''; });
document.getElementById('w-terminal').addEventListener('click', () => input.focus({ preventScroll:true }));

/* ---------- ouverture initiale ---------- */
print('YassirOS — portfolio de Yassir Aboulfarah', 'ok');
print('Tape <b>help</b>, ou double-clique une icône du bureau.', 'dim');
const start = location.hash.slice(1);
if (mobile()) openWin(apps[start] ? start : 'profil');
else { openWin('terminal'); openWin(apps[start] ? start : 'profil'); }
