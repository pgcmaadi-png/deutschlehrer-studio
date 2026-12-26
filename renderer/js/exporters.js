(function () {
  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  async function saveTextFile(defaultName, content, filters) {
    if (window.desktopAPI && window.desktopAPI.saveExportFile) {
      return window.desktopAPI.saveExportFile({ defaultName, content, filters });
    }
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = defaultName;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return { ok: true, filePath: defaultName };
  }

  async function savePdfFromHtml(defaultName, html) {
    if (window.desktopAPI && window.desktopAPI.printPdf) {
      return window.desktopAPI.printPdf({ defaultName, html });
    }
    const win = window.open('', '_blank');
    if (win) {
      win.document.write(html);
      win.document.close();
      win.focus();
      setTimeout(() => win.print(), 250);
    }
    return { ok: true };
  }

  function buildStudentFlashcardsHtml(items, title) {
    const dataJson = JSON.stringify(items).replace(/</g, '\\u003c');
    return `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title || 'Deutsch Flashcards')}</title>
<style>
  body{margin:0;font-family:'Segoe UI',system-ui,sans-serif;background:#F8F7F4;color:#1C232B;display:flex;flex-direction:column;align-items:center;min-height:100vh;padding:24px 16px}
  .wrap{width:100%;max-width:520px}
  h1{font-family:Georgia,serif;font-size:24px;margin:0 0 6px;color:#1F5C5B;text-align:center}
  .sub{text-align:center;color:#5B6672;font-size:14px;margin-bottom:24px}
  .card{background:#fff;border:1px solid #E3DFD6;border-radius:18px;min-height:240px;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:32px;text-align:center;cursor:pointer;box-shadow:0 12px 30px rgba(28,35,43,.06);transition:transform .2s}
  .card:active{transform:scale(.98)}
  .badge{display:inline-block;padding:4px 12px;border-radius:99px;font-size:13px;font-weight:700;margin-bottom:14px;color:#fff}
  .der{background:#2563EB}.die{background:#BE123C}.das{background:#15803D}.none{background:#1F5C5B}
  .word{font-family:Georgia,serif;font-size:34px;font-weight:700;margin-bottom:8px}
  .meta{color:#5B6672;font-size:15px}
  .ar{font-size:24px;direction:rtl;margin-top:8px;color:#1F5C5B;font-weight:600}
  .ex{margin-top:16px;padding:12px 16px;background:#F8F7F4;border-radius:10px;font-size:14px;color:#334155}
  .controls{display:flex;gap:10px;margin-top:20px;justify-content:center;flex-wrap:wrap}
  button{border:1px solid #E3DFD6;background:#fff;color:#1C232B;padding:10px 18px;border-radius:10px;font-size:14px;font-weight:600;cursor:pointer}
  button.primary{background:#1F5C5B;color:#fff;border-color:#1F5C5B}
  .prog{text-align:center;margin-top:14px;font-size:13px;color:#5B6672}
</style>
</head>
<body>
<div class="wrap">
  <h1>${esc(title || 'Wortschatz-Karteikarten')}</h1>
  <div class="sub">Tippe auf die Karte, um die Übersetzung zu zeigen</div>
  <div class="card" id="card" onclick="flip()"></div>
  <div class="controls">
    <button onclick="move(-1)">← Zurück</button>
    <button class="primary" onclick="flip()">Umdrehen</button>
    <button onclick="move(1)">Weiter →</button>
    <button onclick="shuffle()">Mischen</button>
  </div>
  <div class="prog" id="prog"></div>
</div>
<script>
let deck = ${dataJson};
let idx = 0, flipped = false;
function render(){
  const c = deck[idx];
  const card = document.getElementById('card');
  if(!c){ card.innerHTML='<div>Keine Karten vorhanden.</div>'; return; }
  const cls = c.article==='der'?'der':c.article==='die'?'die':c.article==='das'?'das':'none';
  if(!flipped){
    card.innerHTML = '<span class="badge '+cls+'">'+(c.level||'')+(c.article?' · '+c.article:'')+'</span>'
      + '<div class="word">'+(c.article?c.article+' ':'')+c.word+'</div>'
      + '<div class="meta">'+(c.plural?'Plural: '+c.plural:'')+'</div>';
  } else {
    card.innerHTML = '<div class="ar">'+(c.arabic||'')+'</div>'
      + '<div class="meta" style="margin-top:6px">'+(c.english||'')+'</div>'
      + (c.example?'<div class="ex">'+c.example+'</div>':'');
  }
  document.getElementById('prog').textContent = 'Karte '+(idx+1)+' von '+deck.length;
}
function flip(){ flipped=!flipped; render(); }
function move(d){ idx=(idx+d+deck.length)%deck.length; flipped=false; render(); }
function shuffle(){ deck.sort(()=>Math.random()-.5); idx=0; flipped=false; render(); }
document.addEventListener('keydown',e=>{ if(e.key===' ') {e.preventDefault();flip();} if(e.key==='ArrowRight') move(1); if(e.key==='ArrowLeft') move(-1); });
render();
</script>
</body>
</html>`;
  }

  function buildStudentArticleGameHtml(items, title) {
    const nouns = items.filter((i) => i.article === 'der' || i.article === 'die' || i.article === 'das');
    const dataJson = JSON.stringify(nouns).replace(/</g, '\\u003c');
    return `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title || 'der / die / das Trainer')}</title>
<style>
  body{margin:0;font-family:'Segoe UI',system-ui,sans-serif;background:#F8F7F4;color:#1C232B;display:flex;align-items:center;justify-content:center;min-height:100vh;padding:20px}
  .box{width:100%;max-width:480px;background:#fff;border:1px solid #E3DFD6;border-radius:18px;padding:32px;text-align:center;box-shadow:0 12px 30px rgba(28,35,43,.06)}
  h1{font-family:Georgia,serif;color:#1F5C5B;margin:0 0 8px;font-size:24px}
  .stats{font-size:14px;color:#5B6672;margin-bottom:24px}
  .word{font-family:Georgia,serif;font-size:38px;font-weight:700;margin:18px 0 6px}
  .hint{font-size:15px;color:#5B6672;margin-bottom:24px;direction:rtl}
  .btns{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
  button{padding:14px;border:none;border-radius:12px;color:#fff;font-size:18px;font-weight:700;cursor:pointer}
  .der{background:#2563EB}.die{background:#BE123C}.das{background:#15803D}
  .fb{margin-top:20px;min-height:44px;font-weight:600;font-size:15px}
</style>
</head>
<body>
<div class="box">
  <h1>${esc(title || 'der / die / das Trainer')}</h1>
  <div class="stats" id="stats">Punkte: 0 · Serie: 0</div>
  <div class="word" id="word">—</div>
  <div class="hint" id="hint"></div>
  <div class="btns">
    <button class="der" onclick="guess('der')">der</button>
    <button class="die" onclick="guess('die')">die</button>
    <button class="das" onclick="guess('das')">das</button>
  </div>
  <div class="fb" id="fb"></div>
</div>
<script>
const list = ${dataJson};
let cur = null, score = 0, streak = 0;
function next(){
  cur = list[Math.floor(Math.random()*list.length)];
  document.getElementById('word').textContent = cur.word;
  document.getElementById('hint').textContent = cur.arabic || cur.english || '';
  document.getElementById('fb').textContent = '';
}
function guess(a){
  if(!cur) return;
  const fb = document.getElementById('fb');
  if(a === cur.article){
    score++; streak++;
    fb.style.color = '#15803D';
    fb.textContent = '✓ Richtig! ' + cur.article + ' ' + cur.word + (cur.plural && cur.plural!=='–' ? ' ('+cur.plural+')' : '');
  } else {
    streak = 0;
    fb.style.color = '#BE123C';
    fb.textContent = '✗ Richtig ist: ' + cur.article + ' ' + cur.word;
  }
  document.getElementById('stats').textContent = 'Punkte: '+score+' · Serie: '+streak;
  setTimeout(next, 1100);
}
next();
</script>
</body>
</html>`;
  }

  function buildWorksheetHtml({ title, level, sections, includeSolutions }) {
    const body = sections.map((sec) => {
      const itemsHtml = sec.items.map((it, idx) =>
        `<li>${esc(it.sentence)}${includeSolutions ? `<div class="sol">Lösung: <strong>${esc(it.answer)}</strong></div>` : ''}</li>`
      ).join('');
      return `<section><h2>${esc(sec.title)}</h2><ol>${itemsHtml}</ol></section>`;
    }).join('');
    return `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="UTF-8">
<title>${esc(title)}</title>
<style>
  body{font-family:'Segoe UI',system-ui,sans-serif;color:#1C232B;max-width:760px;margin:32px auto;padding:0 24px;line-height:1.6}
  header{border-bottom:2px solid #1F5C5B;padding-bottom:12px;margin-bottom:24px;display:flex;justify-content:space-between;align-items:baseline}
  h1{font-family:Georgia,serif;font-size:24px;margin:0;color:#1F5C5B}
  .meta{font-size:13px;color:#5B6672;font-weight:600}
  h2{font-size:17px;color:#1F5C5B;margin:24px 0 10px}
  ol{padding-left:20px}
  li{margin-bottom:12px;font-size:15px}
  .sol{color:#15803D;font-size:13px;margin-top:2px}
  footer{margin-top:36px;padding-top:10px;border-top:1px solid #E3DFD6;font-size:12px;color:#5B6672}
</style>
</head>
<body>
  <header>
    <h1>${esc(title)}</h1>
    <div class="meta">Niveau ${esc(level)}${includeSolutions ? ' · Mit Lösungen' : ' · Arbeitsblatt'}</div>
  </header>
  <p style="font-size:13px;color:#5B6672">Name: ___________________________ &nbsp;&nbsp;&nbsp; Datum: _______________</p>
  ${body}
  <footer>Erstellt mit DeutschLehrer Studio</footer>
</body>
</html>`;
  }

  function buildLessonPlanHtml(plan) {
    const rows = (plan.phases || []).map((p) =>
      `<tr><td style="width:100px;font-weight:600">${esc(p.time)}</td><td style="width:160px;font-weight:600;color:#1F5C5B">${esc(p.phase)}</td><td>${esc(p.activity)}</td></tr>`
    ).join('');
    return `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="UTF-8">
<title>${esc(plan.title)}</title>
<style>
  body{font-family:'Segoe UI',system-ui,sans-serif;color:#1C232B;max-width:780px;margin:32px auto;padding:0 24px;line-height:1.55}
  header{border-bottom:2px solid #1F5C5B;padding-bottom:12px;margin-bottom:20px}
  h1{font-family:Georgia,serif;color:#1F5C5B;margin:0 0 4px;font-size:24px}
  .meta{color:#5B6672;font-size:13px}
  .box{background:#F8F7F4;border:1px solid #E3DFD6;border-radius:8px;padding:12px 16px;margin:14px 0}
  table{width:100%;border-collapse:collapse;margin-top:16px}
  th,td{border:1px solid #E3DFD6;padding:10px;text-align:left;vertical-align:top;font-size:14px}
  th{background:#1F5C5B;color:#fff}
</style>
</head>
<body>
  <header>
    <h1>${esc(plan.title)}</h1>
    <div class="meta">Niveau ${esc(plan.level)} · ${esc(plan.duration)} Minuten · Lehrwerk: ${esc(plan.textbook || 'frei')}</div>
  </header>
  <div class="box"><strong>Lernziele:</strong> ${esc(plan.objectives)}</div>
  <table><thead><tr><th>Zeit</th><th>Phase</th><th>Aktivität / Material</th></tr></thead><tbody>${rows}</tbody></table>
  <div class="box" style="margin-top:18px"><strong>Hausaufgabe:</strong> ${esc(plan.homework || '—')}</div>
</body>
</html>`;
  }

  function buildVocabCsv(items) {
    const header = ['Niveau', 'Thema', 'Artikel', 'Wort', 'Plural', 'Arabisch', 'Englisch', 'Beispielsatz'];
    const lines = [header.join(';')];
    items.forEach((v) => {
      const row = [v.level, v.topic, v.article || '', v.word, v.plural || '', v.arabic || '', v.english || '', v.example || '']
        .map((val) => `"${String(val).replace(/"/g, '""')}"`);
      lines.push(row.join(';'));
    });
    return '\uFEFF' + lines.join('\r\n');
  }

  function buildLandingPageHtml({ teacherName, teacherBio, whatsapp, courses }) {
    const cleanWa = String(whatsapp || '').replace(/\D/g, '');
    const waLink = cleanWa ? `https://wa.me/${cleanWa}?text=${encodeURIComponent('Hallo! Ich interessiere mich für Online-Deutschunterricht.')}` : '#kontakt';
    const courseCards = (courses || []).map((c) => {
      const total = Number(c.sessions || 0) * Number(c.pricePerSession || 0);
      return `<div class="course">
        <div class="lvl">${esc(c.level)}</div>
        <h3>${esc(c.name)}</h3>
        <p class="sched">${esc(c.schedule)}</p>
        <div class="price">${total.toLocaleString('de-DE')} ${esc(c.currency)} <span>(${esc(c.sessions)} Stunden)</span></div>
        <a class="btn-outline" href="${waLink}" target="_blank" rel="noopener">Platz anfragen</a>
      </div>`;
    }).join('');

    return `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(teacherName)} — Online-Deutschunterricht A1–C2</title>
<style>
  body{margin:0;font-family:'Segoe UI',system-ui,sans-serif;background:#F8F7F4;color:#1C232B;line-height:1.6}
  .hero{max-width:980px;margin:0 auto;padding:72px 24px 48px;text-align:center}
  h1{font-family:Georgia,serif;font-size:clamp(32px,5vw,48px);margin:0 0 16px;color:#1F5C5B}
  .bio{max-width:640px;margin:0 auto 28px;color:#475569;font-size:17px}
  .btn{display:inline-block;background:#1F5C5B;color:#fff;text-decoration:none;padding:14px 28px;border-radius:10px;font-weight:600}
  .section{max-width:980px;margin:0 auto;padding:32px 24px 64px}
  .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:20px}
  .course{background:#fff;border:1px solid #E3DFD6;border-radius:14px;padding:24px;display:flex;flex-direction:column}
  .lvl{font-size:12px;font-weight:700;color:#C47B2B;text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px}
  .course h3{font-family:Georgia,serif;margin:0 0 8px;font-size:20px}
  .sched{color:#5B6672;font-size:14px;margin:0 0 16px}
  .price{font-size:22px;font-weight:700;color:#1F5C5B;margin-top:auto;margin-bottom:14px}
  .price span{font-size:13px;font-weight:500;color:#5B6672}
  .btn-outline{text-align:center;border:1px solid #1F5C5B;color:#1F5C5B;text-decoration:none;padding:10px 16px;border-radius:8px;font-weight:600}
  footer{text-align:center;padding:24px;color:#5B6672;font-size:13px;border-top:1px solid #E3DFD6}
</style>
</head>
<body>
  <section class="hero">
    <h1>${esc(teacherName)}</h1>
    <p class="bio">${esc(teacherBio)}</p>
    <a class="btn" href="${waLink}" target="_blank" rel="noopener">Kostenlose Probestunde anfragen</a>
  </section>
  <section class="section">
    <h2 style="font-family:Georgia,serif;text-align:center;margin-bottom:28px;color:#1F5C5B">Kursangebot (A1–C2)</h2>
    <div class="grid">${courseCards}</div>
  </section>
  <footer id="kontakt">${esc(teacherName)} · Online-Deutschunterricht per Google Meet</footer>
</body>
</html>`;
  }

  window.StudioExporters = {
    esc,
    saveTextFile,
    savePdfFromHtml,
    buildStudentFlashcardsHtml,
    buildStudentArticleGameHtml,
    buildWorksheetHtml,
    buildLessonPlanHtml,
    buildVocabCsv,
    buildLandingPageHtml
  };
})();
