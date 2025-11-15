import { $, $$, el, get, set, buzz, burst, drag, fx, play, song, toast, wait, start } from './kit.js';
import { options, letters } from './words.js';
start(options);

const stage = $('.stage'), msg = $('.msg'), seal = $('.seal'), papers = $('.papers'), tint = ['#fff8e6', '#ffe3e8', '#e2f1ff', '#fff3b8', '#e6f7dc'], seen = () => get('seen', []), esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const small = '<svg class="seen" viewBox="0 0 100 100" role="img" aria-label="read"><path d="M50 92C18 68 6 52 6 33 6 8 40 6 50 28 60 6 94 8 94 33c0 19-12 35-44 59Z" fill="#e0263f"/></svg>';

$('.front').onclick = () => { stage.classList.add('over'); fx('paper'); buzz(12); msg.textContent = 'Pull the heart off.'; setTimeout(() => seal.focus({ preventScroll: true }), 900); };
async function open() {
  if (stage.classList.contains('open')) return; fx('pull'); buzz([10, 40, 16]); stage.classList.add('open'); song(true); msg.textContent = 'Five of them. Pull one out.'; await wait(300); fx('paper'); await wait(1500); stage.classList.add('ready'); $('.paper')?.focus({ preventScroll: true });
}
const move = (x, y) => { seal.style.setProperty('--x', x + 'px'); seal.style.setProperty('--y', y + 'px'); seal.style.setProperty('--r', x / 4 - 8 + 'deg'); };
drag(seal, { start: () => seal.classList.add('held'), move: ({ dx, dy }) => { const far = Math.hypot(dx, dy); if (far > 95) { seal.classList.remove('held'); open(); } else move(dx * .75, dy * .75); }, tap: open, end: () => { seal.classList.remove('held'); move(0, 0); } });
seal.addEventListener('click', e => e.detail === 0 && open());

function lay() {
  papers.replaceChildren(...letters.map((l, i) => {
    const p = el(`<button type="button" class="paper" style="--i:${i};--c:${tint[i % tint.length]};z-index:${i}">${esc(l.title)}${seen().includes(i) ? small : ''}</button>`);
    drag(p, { move: ({ dy }) => p.style.setProperty('--pull', Math.min(0, dy) + 'px'), tap: () => read(i), end: ({ dy }) => { p.style.removeProperty('--pull'); if (dy < -60) read(i); } }); p.addEventListener('click', e => e.detail === 0 && read(i)); return p;
  }));
}
function page(c, title, body, buttons) {
  const d = el(`<dialog class="page" style="--c:${c}" aria-label="${esc(title)}"><h2>${esc(title)}</h2><div class="words" tabindex="0">${body}</div><div class="foot">${buttons.map((b, i) => `<button type="button" class="pill ${i < buttons.length - 1 ? 'soft' : ''}">${b}</button>`).join('')}</div></dialog>`);
  document.body.append(d); d.addEventListener('close', () => d.remove()); d.addEventListener('click', e => e.target === d && d.close()); d.showModal(); fx('paper'); buzz(10); return d;
}
function read(i) {
  if ($('.page')) return; const l = letters[i]; let n = 0;
  const d = page(tint[i % tint.length], l.title, l.text.split('\n').map(p => `<p>${p.split(' ').map(w => `<span style="--n:${n++}">${esc(w)}</span>`).join(' ')}</p>`).join('') + (l.photo ? `<img class="snap" src="assets/${l.photo}" alt="Pooju" width="720" height="720">` : ''), ['Write back', 'Fold it']);
  $('.words', d).addEventListener('click', () => $$('.words span', d).forEach(s => (s.style.animation = 'none', s.style.opacity = 1))); const [w, f] = $$('.pill', d); f.focus(); f.onclick = () => d.close(); w.onclick = () => { d.close(); reply(); };
  d.addEventListener('close', () => { fx('paper'); if (seen().includes(i)) return; set('seen', [...seen(), i]); lay(); play(seen().length + 3); if (seen().length === letters.length) { fx('win'); burst(innerWidth / 2, innerHeight / 2, ['#e0263f', '#ffb1c1', '#fff'], { heart: true, n: 50, spread: 1.5 }); msg.textContent = 'You read them all. Now I am shy.'; } });
}
function reply() {
  const d = page('#fff8e6', 'Dear Arun,', '<label class="sr" for="back">Your letter</label><textarea id="back" maxlength="1200" placeholder="It stays on this phone until you send it."></textarea>', ['Keep it here', 'Send it']), t = $('textarea', d), [keep, send] = $$('.pill', d);
  t.value = get('reply', ''); t.oninput = () => { set('reply', t.value); t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; }; t.oninput(); t.focus(); keep.onclick = () => { d.close(); toast('Kept. Nobody else can read it.'); };
  send.onclick = async () => { const text = t.value.trim(); if (!text) { t.focus(); return toast('Write one word first. Any word.'); } try { if (navigator.share) await navigator.share({ text: 'Dear Arun,\n' + text }); else { await navigator.clipboard.writeText('Dear Arun,\n' + text); toast('Copied. Paste it to him.'); } d.close(); fx('win'); } catch (e) { if (e.name !== 'AbortError') toast('Could not send. It is still saved here.'); } };
}
lay();
