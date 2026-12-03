/* Home hero: visitors ask questions; /api/ask answers from Service Road's published facts. */
(() => {
  const form = document.getElementById('ahForm'); if (!form) return;
  const q = document.getElementById('ahQ'), go = document.getElementById('ahGo'), thread = document.getElementById('ahThread');
  const API = location.hostname === 'localhost' || location.hostname === '127.0.0.1' ? 'http://localhost:8797/api/ask' : '/api/ask';
  const history = []; let busy = false;
  const esc = t => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const linkify = t => esc(t).replace(/https?:\/\/[^\s)]+[^\s).,]/g, u => `<a href="${u}" rel="noopener">${u.replace(/^https:\/\//, '')}</a>`)
    .replace(/780-402-0959/g, '<a href="tel:+17804020959">780-402-0959</a>');
  const add = (cls, html) => { const d = document.createElement('div'); d.className = 'ah-msg ' + cls; d.innerHTML = html; thread.append(d); return d; };
  const grow = () => { q.style.height = 'auto'; q.style.height = Math.min(q.scrollHeight, 160) + 'px'; go.disabled = busy || !q.value.trim(); };

  async function ask(text) {
    text = text.trim().slice(0, 600); if (!text || busy) return;
    busy = true; q.value = ''; grow();
    add('u', esc(text)); history.push({ role: 'user', content: text });
    const wait = add('a wait', '<b>Service Road</b><span></span><span></span><span></span>');
    let answer;
    try {
      const r = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages: history.slice(-8) }) });
      const j = await r.json(); answer = j.answer || j.error;
    } catch { answer = null; }
    answer = answer || 'The assistant is unavailable right now. Call or text 780-402-0959.';
    history.push({ role: 'assistant', content: answer });
    wait.classList.remove('wait'); wait.innerHTML = '<b>Service Road</b>' + linkify(answer);
    busy = false; grow(); q.focus({ preventScroll: true });
    form.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  form.addEventListener('submit', e => { e.preventDefault(); ask(q.value); });
  q.addEventListener('input', grow);
  q.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(q.value); } });
  document.getElementById('ahChips').addEventListener('click', e => { const b = e.target.closest('button'); if (b) ask(b.textContent); });
  grow();
})();
