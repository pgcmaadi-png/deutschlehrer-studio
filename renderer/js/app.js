(function () {
  const C = window.CURRICULUM;
  const Store = window.StudioStore;
  const Exp = window.StudioExporters;
  const AI = window.GeminiAI;

  const esc = Exp.esc;

  let currentView = 'home';
  let subTabs = {
    curriculum: 'plans',
    exercises: 'worksheets',
    interactive: 'flashcards',
    students: 'list',
    marketing: 'templates'
  };

  let appInfo = { version: '1.0.0', isPackaged: false };
  let geminiStatus = { hasKey: false, masked: '', encrypted: false };
  let updateState = { state: 'idle', message: 'Noch nicht geprüft.', version: '', percent: 0 };

  // Interactive runtime state
  let vocabSearch = '';
  let vocabScope = 'active'; // 'active' or 'all'
  let showSolutionsMap = {};
  let fcState = { deck: [], index: 0, flipped: false, scope: 'active' };
  let gameState = { scope: 'active', current: null, score: 0, streak: 0, feedback: '', feedbackType: '' };
  let verbState = { index: 0, inputs: { praesens_er: '', praeteritum_er: '', perfekt_er: '', konjunktiv2_ich: '' }, checked: false };
  let placementState = { answers: {}, finished: false };
  let gradingState = {
    studentId: '',
    level: 'A2',
    taskType: 'E-Mail',
    text: '',
    tags: [],
    scores: { aufgabe: 7, kohaerenz: 7, wortschatz: 6, strukturen: 6 },
    aiOutput: '',
    offlineOutput: ''
  };
  let aiDrafts = { lesson: '', exercise: '', reading: '', marketing: '' };

  const VIEW_META = {
    home: { title: 'Übersicht', subtitle: 'Dein Offline- & Online-Arbeitsplatz für Deutschunterricht (A1–C2)' },
    curriculum: { title: 'Unterricht & Wortschatz', subtitle: 'Unterrichtspläne, zweisprachige Grammatik & Wortschatz-Manager' },
    exercises: { title: 'Übungen & Prüfungen', subtitle: 'Arbeitsblätter, Lesetexte, Goethe-/telc-Training & Einstufungstest' },
    interactive: { title: 'Interaktive Tools', subtitle: 'Für den Live-Unterricht oder als eigenständige HTML-Datei für Schüler' },
    students: { title: 'Schüler & Korrektur', subtitle: 'Lernenden-Verwaltung, Bewertungsbogen & Gemini-Korrektur' },
    marketing: { title: 'Marketing & Kurse', subtitle: 'Vorlagen auf Deutsch & Arabisch, Preisplaner & Mini-Landingpage' },
    settings: { title: 'Einstellungen & Update', subtitle: 'Gemini-API, Datensicherung und automatische Online-Updates' }
  };

  function toast(message, isError) {
    const container = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = `toast${isError ? ' error' : ''}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3400);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => toast('In die Zwischenablage kopiert.')).catch(() => toast('Kopieren fehlgeschlagen.', true));
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      toast('In die Zwischenablage kopiert.');
    }
  }

  function getActiveLevel() {
    return Store.getState().activeLevel || 'A1';
  }

  function articleBadgeClass(article) {
    if (article === 'der') return 'badge-der';
    if (article === 'die') return 'badge-die';
    if (article === 'das') return 'badge-das';
    return '';
  }

  function getFilteredVocab(scope) {
    const all = Store.getAllVocab();
    const lvl = getActiveLevel();
    return scope === 'all' ? all : all.filter((v) => v.level === lvl);
  }

  function updateConnectionUI() {
    const online = navigator.onLine;
    const dot = document.getElementById('conn-dot');
    const label = document.getElementById('conn-label');
    if (dot && label) {
      dot.classList.toggle('offline', !online);
      label.textContent = online ? 'Online & Offline bereit' : 'Offline-Modus';
    }
    const badge = document.getElementById('ai-status-badge');
    if (badge) {
      if (geminiStatus.hasKey && online) {
        badge.textContent = 'Gemini: bereit';
        badge.classList.add('ready');
      } else if (geminiStatus.hasKey && !online) {
        badge.textContent = 'Gemini: offline';
        badge.classList.remove('ready');
      } else {
        badge.textContent = 'Gemini: Key fehlt';
        badge.classList.remove('ready');
      }
    }
    const verEl = document.getElementById('sidebar-version');
    if (verEl) verEl.textContent = `v${appInfo.version}`;
  }

  function renderGlobalLevelSwitcher() {
    const container = document.getElementById('global-level-switcher');
    const active = getActiveLevel();
    container.innerHTML = C.LEVELS.map(
      (lvl) => `<button class="level-btn ${lvl === active ? 'active' : ''}" data-level="${lvl}">${lvl}</button>`
    ).join('');
    container.querySelectorAll('.level-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        Store.getState().activeLevel = btn.dataset.level;
        gradingState.level = btn.dataset.level;
        Store.save();
        renderGlobalLevelSwitcher();
        resetFlashcardsDeck();
        pickNextArticleWord();
        renderView();
      });
    });
  }

  function navigate(view) {
    currentView = view;
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === view);
    });
    const meta = VIEW_META[view] || VIEW_META.home;
    document.getElementById('page-title').textContent = meta.title;
    document.getElementById('page-subtitle').textContent = meta.subtitle;
    renderView();
  }

  function renderTabs(sectionKey, items) {
    const active = subTabs[sectionKey];
    return `<div class="tabs">${items.map((it) =>
      `<button class="tab-btn ${it.id === active ? 'active' : ''}" data-tab="${it.id}">${esc(it.label)}</button>`
    ).join('')}</div>`;
  }

  function bindTabs(sectionKey) {
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        subTabs[sectionKey] = btn.dataset.tab;
        renderView();
      });
    });
  }

  function openModal(title, bodyHtml, onMount) {
    const root = document.getElementById('modal-root');
    root.innerHTML = `<div class="modal">
      <div class="modal-header">
        <h2>${esc(title)}</h2>
        <button class="btn btn-sm" id="modal-close-btn">✕</button>
      </div>
      <div id="modal-body">${bodyHtml}</div>
    </div>`;
    root.classList.remove('hidden');
    document.getElementById('modal-close-btn').addEventListener('click', closeModal);
    root.addEventListener('click', (e) => { if (e.target === root) closeModal(); }, { once: true });
    if (onMount) onMount(root);
  }

  function closeModal() {
    const root = document.getElementById('modal-root');
    root.classList.add('hidden');
    root.innerHTML = '';
  }

  // ---------- VIEWS ----------
  function renderHome(root) {
    const st = Store.getState();
    const lvl = getActiveLevel();
    const meta = C.LEVEL_META[lvl];
    const totalVocab = Store.getAllVocab().length;
    const lvlVocab = getFilteredVocab('active').length;

    root.innerHTML = `
      <div class="hero-banner">
        <div>
          <span class="badge badge-ochre" style="margin-bottom:8px">Aktives Niveau: ${lvl} — ${esc(meta.name)}</span>
          <h2>Bereit für deinen nächsten Deutschunterricht?</h2>
          <p>${esc(meta.desc)} · Empfohlen: ${esc(meta.book)} · Zielprüfung: ${esc(meta.exam)}</p>
        </div>
        <div class="hero-actions">
          <button class="btn btn-ochre" id="quick-plan">Unterricht planen</button>
          <button class="btn btn-light" id="quick-game">der/die/das Trainer</button>
          <button class="btn btn-light" id="quick-grade">Text korrigieren</button>
        </div>
      </div>

      <div class="grid-4 mb-16">
        <div class="stat-card">
          <div class="stat-label">Schüler/innen</div>
          <div class="stat-value">${st.students.length}</div>
          <div class="stat-hint">Lokal &amp; offline gespeichert</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Unterrichtspläne</div>
          <div class="stat-value">${st.lessonPlans.length}</div>
          <div class="stat-hint">Für Niveaus A1–C2</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Wortschatz</div>
          <div class="stat-value">${totalVocab}</div>
          <div class="stat-hint">${lvlVocab} Einträge auf ${lvl}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Korrekturen</div>
          <div class="stat-value">${st.corrections.length}</div>
          <div class="stat-hint">${geminiStatus.hasKey ? 'Gemini-KI aktivierbar' : 'Offline-Bewertung aktiv'}</div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <h3>Schnellzugriff auf deine 5 Module</h3>
          <p class="muted">Alle Werkzeuge laufen offline; Gemini-Erstellung &amp; Auto-Update nutzen das Internet.</p>
          <div class="flex-row mt-12">
            <button class="btn" data-go="curriculum">Unterricht &amp; Wortschatz</button>
            <button class="btn" data-go="exercises">Übungen &amp; Prüfungen</button>
            <button class="btn" data-go="interactive">Flashcards &amp; Spiele</button>
            <button class="btn" data-go="students">Schüler &amp; Korrektur</button>
            <button class="btn" data-go="marketing">Marketing &amp; Preise</button>
          </div>
        </div>
        <div class="card">
          <div class="flex-between">
            <h3>Programmstatus &amp; Updates</h3>
            <span class="badge badge-level">v${esc(appInfo.version)}</span>
          </div>
          <p class="muted mt-12">${esc(updateState.message)}</p>
          <div class="flex-row">
            <button class="btn btn-primary btn-sm" id="home-check-update">Nach Updates suchen</button>
            <button class="btn btn-sm" data-go="settings">Gemini &amp; Backup einrichten</button>
          </div>
        </div>
      </div>

      <div class="card mt-20">
        <h3>Niveau-Übersicht A1 bis C2</h3>
        <div class="grid-3 mt-12">
          ${C.LEVELS.map((l) => {
            const m = C.LEVEL_META[l];
            return `<div class="stat-card" style="cursor:pointer;${l === lvl ? 'border-color:var(--accent);background:var(--accent-soft)' : ''}" data-pick-lvl="${l}">
              <div class="flex-between">
                <strong style="font-size:16px;color:var(--accent)">${l}</strong>
                <span class="badge">${esc(m.hours)}</span>
              </div>
              <div style="font-weight:600;margin-top:4px">${esc(m.name)}</div>
              <div class="stat-hint mt-12">${esc(m.exam)}</div>
            </div>`;
          }).join('')}
        </div>
      </div>
    `;

    document.getElementById('quick-plan').addEventListener('click', () => { subTabs.curriculum = 'plans'; navigate('curriculum'); });
    document.getElementById('quick-game').addEventListener('click', () => { subTabs.interactive = 'articles'; navigate('interactive'); });
    document.getElementById('quick-grade').addEventListener('click', () => { subTabs.students = 'grading'; navigate('students'); });
    document.getElementById('home-check-update').addEventListener('click', handleCheckUpdate);
    root.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => navigate(b.dataset.go)));
    root.querySelectorAll('[data-pick-lvl]').forEach((el) => el.addEventListener('click', () => {
      Store.getState().activeLevel = el.dataset.pickLvl;
      Store.save();
      renderGlobalLevelSwitcher();
      renderView();
    }));
  }

  // ---------- MODULE 1: CURRICULUM ----------
  function renderCurriculum(root) {
    const tab = subTabs.curriculum;
    const header = renderTabs('curriculum', [
      { id: 'plans', label: 'Unterrichtspläne' },
      { id: 'grammar', label: 'Grammatik (DE + AR)' },
      { id: 'vocab', label: 'Wortschatz-Manager' }
    ]);

    if (tab === 'plans') {
      const lvl = getActiveLevel();
      const plans = Store.getState().lessonPlans;
      const filtered = plans.filter((p) => p.level === lvl);
      root.innerHTML = `${header}
        <div class="toolbar">
          <div class="toolbar-group">
            <span class="badge badge-level">Niveau ${lvl}</span>
            <span class="muted" style="font-size:13px">${filtered.length} von ${plans.length} Plänen auf ${lvl}</span>
          </div>
          <div class="toolbar-group">
            <button class="btn btn-primary" id="btn-new-plan">+ Neuer Unterrichtsplan</button>
          </div>
        </div>

        <div class="card mb-16">
          <h3>Mit Gemini einen Unterrichtsplan generieren (online)</h3>
          <div class="grid-3 mt-12">
            <div class="field"><label>Thema</label><input type="text" id="ai-lp-topic" placeholder="z. B. Im Restaurant bestellen"></div>
            <div class="field"><label>Dauer (Min.)</label><input type="number" id="ai-lp-dur" value="60" min="30" max="180"></div>
            <div class="field"><label>Lehrwerk (optional)</label><input type="text" id="ai-lp-book" placeholder="z. B. Menschen ${lvl}"></div>
          </div>
          <div class="flex-row">
            <button class="btn btn-ochre" id="btn-ai-lp">Mit Gemini erstellen</button>
            ${aiDrafts.lesson ? '<button class="btn btn-sm" id="btn-copy-ai-lp">Ergebnis kopieren</button>' : ''}
          </div>
          ${aiDrafts.lesson ? `<div class="ai-output">${esc(aiDrafts.lesson)}</div>` : ''}
        </div>

        <div class="grid-2">
          ${(filtered.length ? filtered : plans).map((p) => `
            <div class="card">
              <div class="flex-between">
                <span class="badge badge-level">${esc(p.level)} · ${esc(p.duration)} Min.</span>
                <div class="flex-row">
                  <button class="btn btn-sm" data-pdf-plan="${p.id}">PDF / Drucken</button>
                  <button class="btn btn-sm btn-danger" data-del-plan="${p.id}">Löschen</button>
                </div>
              </div>
              <h3 class="mt-12">${esc(p.title)}</h3>
              <p class="muted">${esc(p.textbook || 'Freies Material')} · ${esc(p.objectives)}</p>
              <div class="table-wrap">
                <table>
                  <thead><tr><th>Zeit</th><th>Phase</th><th>Aktivität</th></tr></thead>
                  <tbody>
                    ${(p.phases || []).map((ph) => `<tr><td><strong>${esc(ph.time)}</strong></td><td>${esc(ph.phase)}</td><td>${esc(ph.activity)}</td></tr>`).join('')}
                  </tbody>
                </table>
              </div>
              <p class="mt-12" style="font-size:13px"><strong>Hausaufgabe:</strong> ${esc(p.homework || '—')}</p>
            </div>
          `).join('')}
        </div>
      `;
      bindTabs('curriculum');

      document.getElementById('btn-new-plan').addEventListener('click', openNewLessonModal);
      document.getElementById('btn-ai-lp').addEventListener('click', async () => {
        const topic = document.getElementById('ai-lp-topic').value.trim();
        if (!topic) return toast('Bitte ein Thema eingeben.', true);
        const btn = document.getElementById('btn-ai-lp');
        btn.disabled = true; btn.textContent = 'Erstelle …';
        try {
          const req = AI.buildLessonPrompt({
            level: lvl,
            topic,
            duration: document.getElementById('ai-lp-dur').value || 60,
            textbook: document.getElementById('ai-lp-book').value.trim(),
            aiLanguage: Store.getState().settings.aiLanguage
          });
          const res = await AI.generate(req);
          aiDrafts.lesson = res.text;
          renderView();
          toast('Unterrichtsplan mit Gemini erstellt.');
        } catch (err) {
          toast(err.message, true);
          btn.disabled = false; btn.textContent = 'Mit Gemini erstellen';
        }
      });
      const copyBtn = document.getElementById('btn-copy-ai-lp');
      if (copyBtn) copyBtn.addEventListener('click', () => copyText(aiDrafts.lesson));

      root.querySelectorAll('[data-pdf-plan]').forEach((b) => b.addEventListener('click', async () => {
        const plan = Store.getState().lessonPlans.find((x) => x.id === b.dataset.pdfPlan);
        if (!plan) return;
        const html = Exp.buildLessonPlanHtml(plan);
        const res = await Exp.savePdfFromHtml(`Unterrichtsplan-${plan.level}-${plan.title.replace(/\W+/g, '_')}.pdf`, html);
        if (res && res.ok) toast('Unterrichtsplan als PDF exportiert.');
      }));
      root.querySelectorAll('[data-del-plan]').forEach((b) => b.addEventListener('click', () => {
        const st = Store.getState();
        st.lessonPlans = st.lessonPlans.filter((x) => x.id !== b.dataset.delPlan);
        Store.save();
        renderView();
        toast('Unterrichtsplan gelöscht.');
      }));
    } else if (tab === 'grammar') {
      const lvl = getActiveLevel();
      const items = C.GRAMMAR.filter((g) => g.level === lvl);
      root.innerHTML = `${header}
        <div class="toolbar">
          <div class="toolbar-group"><span class="badge badge-level">Grammatik Niveau ${lvl}</span></div>
          <div class="toolbar-group">
            <button class="btn btn-sm" id="btn-copy-grammar">Als Übersicht kopieren</button>
          </div>
        </div>
        <div class="grid-2">
          ${items.map((g) => `
            <div class="card">
              <span class="badge badge-level">${esc(g.level)}</span>
              <h3 class="mt-12">${esc(g.title)}</h3>
              <p class="muted">${esc(g.summary)}</p>
              <div class="formula-box">${esc(g.formula)}</div>
              <ul style="margin:8px 0 0;padding-left:18px;font-size:13.5px">
                ${g.examples.map((ex) => `<li>${esc(ex)}</li>`).join('')}
              </ul>
              <div class="ar-tip">💡 ${esc(g.arTip)}</div>
            </div>
          `).join('')}
        </div>
      `;
      bindTabs('curriculum');
      document.getElementById('btn-copy-grammar').addEventListener('click', () => {
        const txt = items.map((g) => `## ${g.title} (${g.level})\n${g.summary}\nStruktur: ${g.formula}\nBeispiele:\n- ${g.examples.join('\n- ')}\nTipp: ${g.arTip}`).join('\n\n');
        copyText(txt);
      });
    } else {
      const all = getFilteredVocab(vocabScope);
      const q = vocabSearch.toLowerCase().trim();
      const items = q
        ? all.filter((v) => `${v.word} ${v.arabic} ${v.english} ${v.topic}`.toLowerCase().includes(q))
        : all;

      root.innerHTML = `${header}
        <div class="toolbar">
          <div class="toolbar-group">
            <input type="search" id="vocab-search" placeholder="Wort, Arabisch oder Thema suchen …" value="${esc(vocabSearch)}" style="min-width:240px">
            <select id="vocab-scope">
              <option value="active" ${vocabScope === 'active' ? 'selected' : ''}>Nur Niveau ${getActiveLevel()}</option>
              <option value="all" ${vocabScope === 'all' ? 'selected' : ''}>Alle Niveaus (A1–C2)</option>
            </select>
          </div>
          <div class="toolbar-group">
            <button class="btn btn-sm" id="btn-export-csv">CSV (Excel)</button>
            <button class="btn btn-sm" id="btn-export-fc">Flashcards HTML</button>
            <button class="btn btn-primary btn-sm" id="btn-add-vocab">+ Wort hinzufügen</button>
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Niveau</th><th>Wort &amp; Artikel</th><th>Plural</th><th>Arabisch</th><th>Beispiel</th><th></th></tr></thead>
            <tbody>
              ${items.map((v) => `
                <tr>
                  <td><span class="badge badge-level">${esc(v.level)}</span><div style="font-size:11px;color:var(--ink-muted);margin-top:3px">${esc(v.topic)}</div></td>
                  <td>${v.article ? `<span class="badge ${articleBadgeClass(v.article)}" style="margin-right:6px">${esc(v.article)}</span>` : ''}<strong>${esc(v.word)}</strong></td>
                  <td>${esc(v.plural || '–')}</td>
                  <td class="ar-text">${esc(v.arabic || '')}</td>
                  <td style="color:var(--ink-muted)">${esc(v.example || '')}</td>
                  <td>${v.custom ? `<button class="btn btn-sm btn-danger" data-del-vocab="${v.id}">✕</button>` : ''}</td>
                </tr>
              `).join('') || '<tr><td colspan="6" class="empty-state">Keine Einträge gefunden.</td></tr>'}
            </tbody>
          </table>
        </div>
      `;
      bindTabs('curriculum');

      document.getElementById('vocab-search').addEventListener('input', (e) => {
        vocabSearch = e.target.value;
        const pos = e.target.selectionStart;
        renderView();
        const next = document.getElementById('vocab-search');
        if (next) { next.focus(); next.setSelectionRange(pos, pos); }
      });
      document.getElementById('vocab-scope').addEventListener('change', (e) => { vocabScope = e.target.value; renderView(); });
      document.getElementById('btn-add-vocab').addEventListener('click', openAddVocabModal);
      document.getElementById('btn-export-csv').addEventListener('click', async () => {
        const csv = Exp.buildVocabCsv(items);
        const res = await Exp.saveTextFile(`Wortschatz-${vocabScope === 'all' ? 'A1-C2' : getActiveLevel()}.csv`, csv, [{ name: 'CSV', extensions: ['csv'] }]);
        if (res && res.ok) toast('Wortschatz als CSV exportiert.');
      });
      document.getElementById('btn-export-fc').addEventListener('click', async () => {
        const html = Exp.buildStudentFlashcardsHtml(items, `Flashcards ${vocabScope === 'all' ? 'A1–C2' : getActiveLevel()}`);
        const res = await Exp.saveTextFile(`Flashcards-${vocabScope === 'all' ? 'A1-C2' : getActiveLevel()}.html`, html, [{ name: 'HTML', extensions: ['html'] }]);
        if (res && res.ok) toast('Interaktive Flashcards-HTML gespeichert.');
      });
      root.querySelectorAll('[data-del-vocab]').forEach((b) => b.addEventListener('click', () => {
        Store.getState().customVocab = Store.getState().customVocab.filter((v) => v.id !== b.dataset.delVocab);
        Store.save();
        renderView();
        toast('Wort entfernt.');
      }));
    }
  }

  function openNewLessonModal() {
    const lvl = getActiveLevel();
    openModal('Neuer Unterrichtsplan', `
      <div class="grid-2">
        <div class="field"><label>Titel</label><input type="text" id="m-lp-title" placeholder="z. B. Wegbeschreibung in der Stadt"></div>
        <div class="field"><label>Niveau</label><select id="m-lp-lvl">${C.LEVELS.map((l) => `<option ${l === lvl ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
      </div>
      <div class="grid-2">
        <div class="field"><label>Dauer (Minuten)</label><input type="number" id="m-lp-dur" value="60"></div>
        <div class="field"><label>Lehrwerk</label><input type="text" id="m-lp-book" placeholder="z. B. Netzwerk neu ${lvl}"></div>
      </div>
      <div class="field"><label>Lernziele</label><input type="text" id="m-lp-obj" placeholder="Was sollen die Lernenden am Ende können?"></div>
      <div class="field"><label>Phasen (eine Zeile pro Phase: Zeit | Phase | Aktivität)</label>
        <textarea id="m-lp-phases">10 Min | Einstieg | Bildimpuls & Warm-up-Fragen
20 Min | Erarbeitung | Neuer Wortschatz & Grammatik erklären
20 Min | Übung & Sprechen | Partnerdialog / Rollenspiel
10 Min | Abschluss | Zusammenfassung & Hausaufgabe</textarea>
      </div>
      <div class="field"><label>Hausaufgabe</label><input type="text" id="m-lp-hw" placeholder="z. B. 6 Sätze schreiben"></div>
      <div class="modal-footer">
        <button class="btn" id="m-cancel">Abbrechen</button>
        <button class="btn btn-primary" id="m-save">Speichern</button>
      </div>
    `, () => {
      document.getElementById('m-cancel').addEventListener('click', closeModal);
      document.getElementById('m-save').addEventListener('click', () => {
        const title = document.getElementById('m-lp-title').value.trim();
        if (!title) return toast('Bitte einen Titel eingeben.', true);
        const phases = document.getElementById('m-lp-phases').value.split('\n').filter(Boolean).map((line) => {
          const parts = line.split('|').map((s) => s.trim());
          return { time: parts[0] || '', phase: parts[1] || 'Phase', activity: parts[2] || parts[0] || '' };
        });
        Store.getState().lessonPlans.unshift({
          id: Store.uid('lp'),
          level: document.getElementById('m-lp-lvl').value,
          title,
          duration: Number(document.getElementById('m-lp-dur').value) || 60,
          textbook: document.getElementById('m-lp-book').value.trim(),
          objectives: document.getElementById('m-lp-obj').value.trim(),
          phases,
          homework: document.getElementById('m-lp-hw').value.trim()
        });
        Store.save();
        closeModal();
        renderView();
        toast('Unterrichtsplan gespeichert.');
      });
    });
  }

  function openAddVocabModal() {
    const lvl = getActiveLevel();
    openModal('Neues Wort hinzufügen', `
      <div class="grid-3">
        <div class="field"><label>Niveau</label><select id="mv-lvl">${C.LEVELS.map((l) => `<option ${l === lvl ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
        <div class="field"><label>Artikel</label><select id="mv-art"><option value="der">der</option><option value="die">die</option><option value="das">das</option><option value="">(kein / Verb)</option></select></div>
        <div class="field"><label>Thema</label><input type="text" id="mv-topic" value="Alltag"></div>
      </div>
      <div class="grid-2">
        <div class="field"><label>Wort</label><input type="text" id="mv-word" placeholder="z. B. Flughafen"></div>
        <div class="field"><label>Plural</label><input type="text" id="mv-plural" placeholder="z. B. die Flughäfen"></div>
      </div>
      <div class="grid-2">
        <div class="field"><label>Arabisch</label><input type="text" id="mv-ar" dir="rtl" placeholder="مطار"></div>
        <div class="field"><label>Englisch (optional)</label><input type="text" id="mv-en" placeholder="airport"></div>
      </div>
      <div class="field"><label>Beispielsatz</label><input type="text" id="mv-ex" placeholder="Der Flughafen liegt außerhalb der Stadt."></div>
      <div class="modal-footer">
        <button class="btn" id="mv-cancel">Abbrechen</button>
        <button class="btn btn-primary" id="mv-save">Hinzufügen</button>
      </div>
    `, () => {
      document.getElementById('mv-cancel').addEventListener('click', closeModal);
      document.getElementById('mv-save').addEventListener('click', () => {
        const word = document.getElementById('mv-word').value.trim();
        if (!word) return toast('Bitte ein deutsches Wort eingeben.', true);
        Store.getState().customVocab.unshift({
          id: Store.uid('vc'),
          custom: true,
          level: document.getElementById('mv-lvl').value,
          article: document.getElementById('mv-art').value,
          topic: document.getElementById('mv-topic').value.trim() || 'Allgemein',
          word,
          plural: document.getElementById('mv-plural').value.trim() || '–',
          arabic: document.getElementById('mv-ar').value.trim(),
          english: document.getElementById('mv-en').value.trim(),
          example: document.getElementById('mv-ex').value.trim()
        });
        Store.save();
        closeModal();
        renderView();
        toast('Wort gespeichert.');
      });
    });
  }

  // ---------- MODULE 2: EXERCISES ----------
  function renderExercises(root) {
    const tab = subTabs.exercises;
    const lvl = getActiveLevel();
    const header = renderTabs('exercises', [
      { id: 'worksheets', label: 'Arbeitsblätter & Lückentext' },
      { id: 'readings', label: 'Lesetexte & Dialoge' },
      { id: 'exams', label: 'Prüfungstraining' },
      { id: 'placement', label: 'Einstufungstest (A1–C2)' }
    ]);

    if (tab === 'worksheets') {
      const list = C.EXERCISES.filter((e) => e.level === lvl);
      root.innerHTML = `${header}
        <div class="card mb-16">
          <h3>Übungen mit Gemini generieren (online)</h3>
          <div class="grid-3 mt-12">
            <div class="field"><label>Thema / Grammatik</label><input type="text" id="ai-ex-topic" placeholder="z. B. Wechselpräpositionen"></div>
            <div class="field"><label>Aufgabentyp</label>
              <select id="ai-ex-type">
                <option>Lückentext</option>
                <option>Multiple Choice</option>
                <option>Satzbau-Übung</option>
                <option>Übersetzung (AR ↔ DE)</option>
              </select>
            </div>
            <div class="field"><label>Anzahl Aufgaben</label><input type="number" id="ai-ex-count" value="6" min="3" max="15"></div>
          </div>
          <div class="flex-row">
            <button class="btn btn-ochre" id="btn-ai-ex">Mit Gemini erstellen</button>
            ${aiDrafts.exercise ? '<button class="btn btn-sm" id="btn-copy-ai-ex">Kopieren</button>' : ''}
          </div>
          ${aiDrafts.exercise ? `<div class="ai-output">${esc(aiDrafts.exercise)}</div>` : ''}
        </div>

        ${list.map((ex) => {
          const showSol = Boolean(showSolutionsMap[ex.id]);
          return `<div class="card mb-16">
            <div class="flex-between">
              <div><span class="badge badge-level">${esc(ex.level)}</span> <strong style="margin-left:8px;font-size:16px">${esc(ex.title)}</strong></div>
              <div class="flex-row">
                <button class="btn btn-sm" data-toggle-sol="${ex.id}">${showSol ? 'Lösungen verbergen' : 'Lösungen zeigen'}</button>
                <button class="btn btn-sm" data-pdf-ws="${ex.id}" data-sol="0">Arbeitsblatt PDF</button>
                <button class="btn btn-sm btn-primary" data-pdf-ws="${ex.id}" data-sol="1">Lösungsblatt PDF</button>
              </div>
            </div>
            <ol class="mt-12" style="padding-left:20px">
              ${ex.items.map((it) => `<li style="margin-bottom:8px">${esc(it.sentence)}${showSol ? ` <span class="badge badge-das" style="margin-left:8px">${esc(it.answer)}</span>` : ''}</li>`).join('')}
            </ol>
          </div>`;
        }).join('')}
      `;
      bindTabs('exercises');
      document.getElementById('btn-ai-ex').addEventListener('click', async () => {
        const topic = document.getElementById('ai-ex-topic').value.trim();
        if (!topic) return toast('Bitte ein Thema eingeben.', true);
        const btn = document.getElementById('btn-ai-ex');
        btn.disabled = true; btn.textContent = 'Erstelle …';
        try {
          const res = await AI.generate(AI.buildExercisePrompt({
            level: lvl,
            topic,
            exerciseType: document.getElementById('ai-ex-type').value,
            count: document.getElementById('ai-ex-count').value,
            aiLanguage: Store.getState().settings.aiLanguage
          }));
          aiDrafts.exercise = res.text;
          renderView();
          toast('Übung erstellt.');
        } catch (err) { toast(err.message, true); btn.disabled = false; btn.textContent = 'Mit Gemini erstellen'; }
      });
      const copyBtn = document.getElementById('btn-copy-ai-ex');
      if (copyBtn) copyBtn.addEventListener('click', () => copyText(aiDrafts.exercise));
      root.querySelectorAll('[data-toggle-sol]').forEach((b) => b.addEventListener('click', () => {
        showSolutionsMap[b.dataset.toggleSol] = !showSolutionsMap[b.dataset.toggleSol];
        renderView();
      }));
      root.querySelectorAll('[data-pdf-ws]').forEach((b) => b.addEventListener('click', async () => {
        const ex = C.EXERCISES.find((x) => x.id === b.dataset.pdfWs);
        const inc = b.dataset.sol === '1';
        const html = Exp.buildWorksheetHtml({ title: ex.title, level: ex.level, sections: [ex], includeSolutions: inc });
        const res = await Exp.savePdfFromHtml(`${ex.title.replace(/\W+/g, '_')}${inc ? '-Loesung' : ''}.pdf`, html);
        if (res && res.ok) toast('PDF gespeichert.');
      }));
    } else if (tab === 'readings') {
      const list = C.READINGS.filter((r) => r.level === lvl);
      root.innerHTML = `${header}
        <div class="card mb-16">
          <h3>Lesetext oder Dialog mit Gemini erstellen (online)</h3>
          <div class="grid-2 mt-12">
            <div class="field"><label>Thema</label><input type="text" id="ai-rd-topic" placeholder="z. B. Wohnungssuche in Hamburg"></div>
            <div class="field"><label>Textsorte</label><select id="ai-rd-type"><option>Lesetext</option><option>Dialog</option><option>Zeitungsartikel</option><option>E-Mail</option></select></div>
          </div>
          <div class="flex-row">
            <button class="btn btn-ochre" id="btn-ai-rd">Mit Gemini erstellen</button>
            ${aiDrafts.reading ? '<button class="btn btn-sm" id="btn-copy-ai-rd">Kopieren</button>' : ''}
          </div>
          ${aiDrafts.reading ? `<div class="ai-output">${esc(aiDrafts.reading)}</div>` : ''}
        </div>
        ${list.map((r) => {
          const showSol = Boolean(showSolutionsMap[r.id]);
          return `<div class="card mb-16">
            <div class="flex-between">
              <div><span class="badge badge-level">${esc(r.level)}</span> <span class="badge">${esc(r.type)}</span></div>
              <button class="btn btn-sm" data-toggle-sol="${r.id}">${showSol ? 'Antworten verbergen' : 'Antworten zeigen'}</button>
            </div>
            <h3 class="mt-12">${esc(r.title)}</h3>
            <div class="reading-text">${esc(r.text)}</div>
            <strong>Verständnisfragen:</strong>
            <ol style="padding-left:20px">
              ${r.questions.map((q) => `<li style="margin-bottom:6px">${esc(q.q)}${showSol ? `<div style="color:var(--das);font-size:13px">→ ${esc(q.a)}</div>` : ''}</li>`).join('')}
            </ol>
            <div class="ar-tip" style="direction:ltr;text-align:left"><strong>Sprechen-Impuls:</strong> ${esc(r.speakingPrompt)}</div>
          </div>`;
        }).join('')}
      `;
      bindTabs('exercises');
      document.getElementById('btn-ai-rd').addEventListener('click', async () => {
        const topic = document.getElementById('ai-rd-topic').value.trim();
        if (!topic) return toast('Bitte ein Thema eingeben.', true);
        const btn = document.getElementById('btn-ai-rd');
        btn.disabled = true; btn.textContent = 'Schreibe …';
        try {
          const res = await AI.generate(AI.buildReadingPrompt({
            level: lvl, topic, textType: document.getElementById('ai-rd-type').value,
            aiLanguage: Store.getState().settings.aiLanguage
          }));
          aiDrafts.reading = res.text;
          renderView();
          toast('Lesetext erstellt.');
        } catch (err) { toast(err.message, true); btn.disabled = false; btn.textContent = 'Mit Gemini erstellen'; }
      });
      const copyBtn = document.getElementById('btn-copy-ai-rd');
      if (copyBtn) copyBtn.addEventListener('click', () => copyText(aiDrafts.reading));
      root.querySelectorAll('[data-toggle-sol]').forEach((b) => b.addEventListener('click', () => {
        showSolutionsMap[b.dataset.toggleSol] = !showSolutionsMap[b.dataset.toggleSol];
        renderView();
      }));
    } else if (tab === 'exams') {
      const list = C.EXAM_PROMPTS.filter((e) => e.level === lvl);
      root.innerHTML = `${header}
        ${list.map((ep) => `
          <div class="card mb-16">
            <div class="flex-between">
              <div><span class="badge badge-level">${esc(ep.exam)}</span> <span class="badge badge-ochre">${esc(ep.words)}</span></div>
              <button class="btn btn-sm btn-primary" data-send-grade="${ep.level}">Im Korrektur-Studio öffnen</button>
            </div>
            <h3 class="mt-12">Teil Schreiben</h3>
            <p>${esc(ep.schreiben)}</p>
            <div class="divider"></div>
            <h3>Teil Sprechen</h3>
            <p>${esc(ep.sprechen)}</p>
            <div class="divider"></div>
            <strong>Bewertungskriterien:</strong>
            <ul style="margin:6px 0 0;padding-left:18px;font-size:13.5px;color:var(--ink-muted)">
              ${ep.criteria.map((c) => `<li>${esc(c)}</li>`).join('')}
            </ul>
          </div>
        `).join('')}
      `;
      bindTabs('exercises');
      root.querySelectorAll('[data-send-grade]').forEach((b) => b.addEventListener('click', () => {
        gradingState.level = b.dataset.sendGrade;
        subTabs.students = 'grading';
        navigate('students');
      }));
    } else {
      const qs = C.PLACEMENT_QUESTIONS;
      const students = Store.getState().students;
      let resultHtml = '';
      if (placementState.finished) {
        let correct = 0;
        const perLevel = {};
        C.LEVELS.forEach((l) => { perLevel[l] = { ok: 0, total: 0 }; });
        qs.forEach((q, idx) => {
          perLevel[q.level].total++;
          if (placementState.answers[idx] === q.answer) {
            correct++;
            perLevel[q.level].ok++;
          }
        });
        let rec = 'A1';
        for (const l of C.LEVELS) {
          if (perLevel[l].ok >= 2) rec = l;
        }
        resultHtml = `<div class="card mb-16" style="border-color:var(--accent);background:var(--accent-soft)">
          <div class="flex-between">
            <div>
              <h2 style="color:var(--accent)">Ergebnis: ${correct} / ${qs.length} richtig</h2>
              <p style="margin:4px 0 0">Empfohlenes Kursniveau: <strong>${rec} (${esc(C.LEVEL_META[rec].name)})</strong></p>
            </div>
            <div class="flex-row">
              ${students.length ? `<select id="pl-student">${students.map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select>
              <button class="btn btn-primary btn-sm" id="pl-save-student">Bei Schüler/in speichern</button>` : ''}
              <button class="btn btn-sm" id="pl-reset">Neu starten</button>
            </div>
          </div>
          <div class="grid-3 mt-12">
            ${C.LEVELS.map((l) => `<div style="background:#fff;border-radius:8px;padding:10px 12px;border:1px solid var(--border)"><strong>${l}:</strong> ${perLevel[l].ok} / ${perLevel[l].total}</div>`).join('')}
          </div>
        </div>`;
      }

      root.innerHTML = `${header}
        ${resultHtml}
        <div class="card">
          <div class="flex-between mb-16">
            <h3>Einstufungstest A1–C2 (18 Fragen)</h3>
            <button class="btn btn-primary" id="pl-eval">Auswerten</button>
          </div>
          ${qs.map((q, idx) => `
            <div style="padding:12px 0;border-bottom:1px solid var(--border)">
              <div style="margin-bottom:8px"><span class="badge badge-level">${q.level}</span> <strong>${idx + 1}. ${esc(q.q)}</strong></div>
              <div class="flex-row">
                ${q.options.map((opt, oi) => `
                  <label style="display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border:1px solid var(--border);border-radius:8px;cursor:pointer;background:${placementState.answers[idx] === oi ? 'var(--accent-soft)' : '#fff'}">
                    <input type="radio" name="pl-${idx}" value="${oi}" ${placementState.answers[idx] === oi ? 'checked' : ''}>
                    <span>${esc(opt)}</span>
                  </label>
                `).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      `;
      bindTabs('exercises');
      root.querySelectorAll('input[type="radio"]').forEach((r) => r.addEventListener('change', (e) => {
        const idx = Number(e.target.name.replace('pl-', ''));
        placementState.answers[idx] = Number(e.target.value);
      }));
      document.getElementById('pl-eval').addEventListener('click', () => {
        placementState.finished = true;
        renderView();
      });
      const resetBtn = document.getElementById('pl-reset');
      if (resetBtn) resetBtn.addEventListener('click', () => { placementState = { answers: {}, finished: false }; renderView(); });
      const saveBtn = document.getElementById('pl-save-student');
      if (saveBtn) saveBtn.addEventListener('click', () => {
        const sid = document.getElementById('pl-student').value;
        const student = Store.getState().students.find((s) => s.id === sid);
        if (!student) return;
        let correct = 0;
        const perLevel = {};
        C.LEVELS.forEach((l) => { perLevel[l] = 0; });
        qs.forEach((q, idx) => { if (placementState.answers[idx] === q.answer) { correct++; perLevel[q.level]++; } });
        let rec = 'A1';
        C.LEVELS.forEach((l) => { if (perLevel[l] >= 2) rec = l; });
        student.level = rec;
        student.placementScore = `${correct}/${qs.length} (${rec})`;
        Store.save();
        toast(`Einstufung (${rec}) bei ${student.name} gespeichert.`);
      });
    }
  }

  // ---------- MODULE 3: INTERACTIVE ----------
  function resetFlashcardsDeck() {
    fcState.deck = [...getFilteredVocab(fcState.scope)];
    fcState.index = 0;
    fcState.flipped = false;
  }

  function pickNextArticleWord() {
    const nouns = getFilteredVocab(gameState.scope).filter((v) => v.article === 'der' || v.article === 'die' || v.article === 'das');
    if (!nouns.length) { gameState.current = null; return; }
    gameState.current = nouns[Math.floor(Math.random() * nouns.length)];
    gameState.feedback = '';
    gameState.feedbackType = '';
  }

  function renderInteractive(root) {
    const tab = subTabs.interactive;
    const header = renderTabs('interactive', [
      { id: 'flashcards', label: 'Flashcards (Karteikarten)' },
      { id: 'articles', label: 'der / die / das Trainer' },
      { id: 'verbs', label: 'Verben-Konjugation' }
    ]);

    if (tab === 'flashcards') {
      if (!fcState.deck.length) resetFlashcardsDeck();
      const card = fcState.deck[fcState.index];
      root.innerHTML = `${header}
        <div class="toolbar">
          <div class="toolbar-group">
            <select id="fc-scope">
              <option value="active" ${fcState.scope === 'active' ? 'selected' : ''}>Nur Niveau ${getActiveLevel()}</option>
              <option value="all" ${fcState.scope === 'all' ? 'selected' : ''}>Alle Niveaus (A1–C2)</option>
            </select>
          </div>
          <div class="toolbar-group">
            <button class="btn btn-primary btn-sm" id="fc-export">Als Schüler-HTML exportieren</button>
          </div>
        </div>
        <div class="flashcard-stage">
          ${card ? `
            <div class="flashcard" id="fc-card">
              ${!fcState.flipped ? `
                <span class="badge ${articleBadgeClass(card.article)}">${esc(card.level)}${card.article ? ` · ${esc(card.article)}` : ''}</span>
                <div class="flashcard-word">${esc(card.article ? `${card.article} ${card.word}` : card.word)}</div>
                <div class="muted">${card.plural && card.plural !== '–' ? `Plural: ${esc(card.plural)}` : ''}</div>
                <div style="margin-top:16px;font-size:12px;color:var(--ink-muted)">Klicken oder Leertaste zum Umdrehen</div>
              ` : `
                <div class="flashcard-ar">${esc(card.arabic || '')}</div>
                <div class="muted">${esc(card.english || '')}</div>
                ${card.example ? `<div class="formula-box" style="margin-top:14px;font-family:var(--font-sans);color:var(--ink)">${esc(card.example)}</div>` : ''}
              `}
            </div>
            <div class="flex-row" style="justify-content:center">
              <button class="btn" id="fc-prev">← Zurück</button>
              <button class="btn btn-primary" id="fc-flip">Umdrehen</button>
              <button class="btn" id="fc-next">Weiter →</button>
              <button class="btn" id="fc-shuffle">Mischen</button>
            </div>
            <p class="muted mt-12">Karte ${fcState.index + 1} von ${fcState.deck.length}</p>
          ` : '<div class="empty-state">Keine Karten in dieser Auswahl.</div>'}
        </div>
      `;
      bindTabs('interactive');
      document.getElementById('fc-scope').addEventListener('change', (e) => { fcState.scope = e.target.value; resetFlashcardsDeck(); renderView(); });
      document.getElementById('fc-export').addEventListener('click', async () => {
        const html = Exp.buildStudentFlashcardsHtml(fcState.deck, `Flashcards ${fcState.scope === 'all' ? 'A1–C2' : getActiveLevel()}`);
        const res = await Exp.saveTextFile(`Flashcards-${fcState.scope === 'all' ? 'A1-C2' : getActiveLevel()}.html`, html, [{ name: 'HTML', extensions: ['html'] }]);
        if (res && res.ok) toast('Schüler-Flashcards exportiert!');
      });
      if (card) {
        document.getElementById('fc-card').addEventListener('click', () => { fcState.flipped = !fcState.flipped; renderView(); });
        document.getElementById('fc-flip').addEventListener('click', () => { fcState.flipped = !fcState.flipped; renderView(); });
        document.getElementById('fc-prev').addEventListener('click', () => { fcState.index = (fcState.index - 1 + fcState.deck.length) % fcState.deck.length; fcState.flipped = false; renderView(); });
        document.getElementById('fc-next').addEventListener('click', () => { fcState.index = (fcState.index + 1) % fcState.deck.length; fcState.flipped = false; renderView(); });
        document.getElementById('fc-shuffle').addEventListener('click', () => { fcState.deck.sort(() => Math.random() - 0.5); fcState.index = 0; fcState.flipped = false; renderView(); });
      }
    } else if (tab === 'articles') {
      if (!gameState.current) pickNextArticleWord();
      const cur = gameState.current;
      root.innerHTML = `${header}
        <div class="toolbar">
          <div class="toolbar-group">
            <select id="gm-scope">
              <option value="active" ${gameState.scope === 'active' ? 'selected' : ''}>Nur Niveau ${getActiveLevel()}</option>
              <option value="all" ${gameState.scope === 'all' ? 'selected' : ''}>Alle Niveaus (A1–C2)</option>
            </select>
          </div>
          <div class="toolbar-group">
            <button class="btn btn-primary btn-sm" id="gm-export">Spiel als Schüler-HTML exportieren</button>
          </div>
        </div>
        <div class="game-box">
          <div class="flex-between" style="justify-content:center;gap:20px">
            <span class="badge badge-level">Punkte: ${gameState.score}</span>
            <span class="badge badge-ochre">Serie: ${gameState.streak}</span>
          </div>
          ${cur ? `
            <div class="game-word">${esc(cur.word)}</div>
            <div class="ar-text" style="font-size:18px;color:var(--ink-muted)">${esc(cur.arabic || cur.english || '')}</div>
            <div class="article-btns">
              <button class="btn-article der" data-guess="der">der</button>
              <button class="btn-article die" data-guess="die">die</button>
              <button class="btn-article das" data-guess="das">das</button>
            </div>
            <div style="min-height:36px;margin-top:18px;font-weight:700;color:${gameState.feedbackType === 'ok' ? 'var(--das)' : gameState.feedbackType === 'err' ? 'var(--die)' : 'inherit'}">
              ${esc(gameState.feedback)}
            </div>
            <button class="btn btn-sm mt-12" id="gm-skip">Nächstes Wort →</button>
          ` : '<div class="empty-state">Keine Nomen verfügbar.</div>'}
        </div>
      `;
      bindTabs('interactive');
      document.getElementById('gm-scope').addEventListener('change', (e) => { gameState.scope = e.target.value; pickNextArticleWord(); renderView(); });
      document.getElementById('gm-export').addEventListener('click', async () => {
        const items = getFilteredVocab(gameState.scope);
        const html = Exp.buildStudentArticleGameHtml(items, `der / die / das Trainer (${gameState.scope === 'all' ? 'A1–C2' : getActiveLevel()})`);
        const res = await Exp.saveTextFile(`Artikel-Spiel-${gameState.scope === 'all' ? 'A1-C2' : getActiveLevel()}.html`, html, [{ name: 'HTML', extensions: ['html'] }]);
        if (res && res.ok) toast('Artikel-Spiel als HTML exportiert!');
      });
      if (cur) {
        root.querySelectorAll('[data-guess]').forEach((b) => b.addEventListener('click', () => {
          const guess = b.dataset.guess;
          if (guess === cur.article) {
            gameState.score++; gameState.streak++;
            gameState.feedback = `✓ Richtig! ${cur.article} ${cur.word}${cur.plural && cur.plural !== '–' ? ` (${cur.plural})` : ''}`;
            gameState.feedbackType = 'ok';
          } else {
            gameState.streak = 0;
            gameState.feedback = `✗ Richtig ist: ${cur.article} ${cur.word}`;
            gameState.feedbackType = 'err';
          }
          renderView();
        }));
        document.getElementById('gm-skip').addEventListener('click', () => { pickNextArticleWord(); renderView(); });
      }
    } else {
      const verb = C.VERBS[verbState.index % C.VERBS.length];
      const fields = [
        { key: 'praesens_er', label: 'Präsens (er/sie/es)' },
        { key: 'praeteritum_er', label: 'Präteritum (er/sie/es)' },
        { key: 'perfekt_er', label: 'Perfekt (er/sie/es)' },
        { key: 'konjunktiv2_ich', label: 'Konjunktiv II (ich)' }
      ];
      root.innerHTML = `${header}
        <div class="card" style="max-width:680px;margin:0 auto">
          <div class="flex-between">
            <div><span class="badge badge-level">${esc(verb.level)}</span> <span class="badge">${esc(verb.type)}</span></div>
            <span class="muted">Verb ${verbState.index + 1} von ${C.VERBS.length}</span>
          </div>
          <h2 style="font-size:32px;margin:14px 0 4px;color:var(--accent)">${esc(verb.infinitive)}</h2>
          <div class="ar-text mb-16" style="color:var(--ink-muted)">${esc(verb.arabic)}</div>
          <div class="grid-2">
            ${fields.map((f) => {
              const val = verbState.inputs[f.key] || '';
              const expected = verb.forms[f.key];
              const ok = verbState.checked && val.trim().toLowerCase() === expected.toLowerCase();
              return `<div class="field">
                <label>${esc(f.label)}</label>
                <input type="text" data-vkey="${f.key}" value="${esc(val)}" placeholder="Form eingeben …">
                ${verbState.checked ? `<div style="font-size:12.5px;font-weight:600;color:${ok ? 'var(--das)' : 'var(--die)'}">${ok ? '✓ Richtig' : `Lösung: ${esc(expected)}`}</div>` : ''}
              </div>`;
            }).join('')}
          </div>
          <div class="flex-row mt-12">
            <button class="btn btn-primary" id="vb-check">Prüfen</button>
            <button class="btn" id="vb-next">Nächstes Verb →</button>
          </div>
        </div>
      `;
      bindTabs('interactive');
      root.querySelectorAll('[data-vkey]').forEach((inp) => inp.addEventListener('input', (e) => {
        verbState.inputs[e.target.dataset.vkey] = e.target.value;
      }));
      document.getElementById('vb-check').addEventListener('click', () => { verbState.checked = true; renderView(); });
      document.getElementById('vb-next').addEventListener('click', () => {
        verbState.index = (verbState.index + 1) % C.VERBS.length;
        verbState.inputs = { praesens_er: '', praeteritum_er: '', perfekt_er: '', konjunktiv2_ich: '' };
        verbState.checked = false;
        renderView();
      });
    }
  }

  // ---------- MODULE 4: STUDENTS & GRADING ----------
  function renderStudents(root) {
    const tab = subTabs.students;
    const st = Store.getState();
    const header = renderTabs('students', [
      { id: 'list', label: `Schüler/innen (${st.students.length})` },
      { id: 'grading', label: 'Korrektur-Studio' },
      { id: 'history', label: `Korrektur-Verlauf (${st.corrections.length})` }
    ]);

    if (tab === 'list') {
      root.innerHTML = `${header}
        <div class="toolbar">
          <span class="muted">Alle Schülerdaten &amp; Notizen bleiben 100 % lokal auf deinem Computer.</span>
          <button class="btn btn-primary" id="btn-add-student">+ Schüler/in anlegen</button>
        </div>
        <div class="grid-2">
          ${st.students.map((s) => `
            <div class="card">
              <div class="flex-between">
                <div>
                  <h3 style="margin:0">${esc(s.name)}</h3>
                  <div class="flex-row mt-12">
                    <span class="badge badge-level">${esc(s.level)}</span>
                    ${s.targetExam ? `<span class="badge badge-ochre">${esc(s.targetExam)}</span>` : ''}
                    ${s.placementScore ? `<span class="badge">Test: ${esc(s.placementScore)}</span>` : ''}
                  </div>
                </div>
                <button class="btn btn-sm btn-danger" data-del-student="${s.id}">Löschen</button>
              </div>
              <p class="muted mt-12" style="margin-bottom:6px">
                <strong>Lehrwerk:</strong> ${esc(s.textbook || '—')} · <strong>Termin:</strong> ${esc(s.schedule || '—')}
              </p>
              <p style="font-size:13px;margin:0 0 12px;color:var(--ink)">${esc(s.notes || 'Keine Notizen.')}</p>
              <div class="flex-row">
                <button class="btn btn-sm btn-primary" data-grade-student="${s.id}">Text korrigieren</button>
                <button class="btn btn-sm" data-edit-student="${s.id}">Bearbeiten</button>
                ${s.meetLink ? `<button class="btn btn-sm" data-open-link="${esc(s.meetLink)}">Google Meet öffnen</button>` : ''}
              </div>
            </div>
          `).join('') || '<div class="empty-state">Noch keine Schüler/innen angelegt.</div>'}
        </div>
      `;
      bindTabs('students');
      document.getElementById('btn-add-student').addEventListener('click', () => openStudentModal(null));
      root.querySelectorAll('[data-edit-student]').forEach((b) => b.addEventListener('click', () => {
        const stu = st.students.find((x) => x.id === b.dataset.editStudent);
        openStudentModal(stu);
      }));
      root.querySelectorAll('[data-del-student]').forEach((b) => b.addEventListener('click', () => {
        st.students = st.students.filter((x) => x.id !== b.dataset.delStudent);
        Store.save(); renderView(); toast('Eintrag gelöscht.');
      }));
      root.querySelectorAll('[data-grade-student]').forEach((b) => b.addEventListener('click', () => {
        const stu = st.students.find((x) => x.id === b.dataset.gradeStudent);
        if (stu) { gradingState.studentId = stu.id; gradingState.level = stu.level; }
        subTabs.students = 'grading';
        renderView();
      }));
      root.querySelectorAll('[data-open-link]').forEach((b) => b.addEventListener('click', () => {
        const url = b.dataset.openLink;
        if (window.desktopAPI && window.desktopAPI.openExternal) window.desktopAPI.openExternal(url);
        else window.open(url, '_blank');
      }));
    } else if (tab === 'grading') {
      const totalPts = gradingState.scores.aufgabe + gradingState.scores.kohaerenz + gradingState.scores.wortschatz + gradingState.scores.strukturen;
      const pct = Math.round((totalPts / 40) * 100);
      root.innerHTML = `${header}
        <div class="grid-2">
          <div class="card">
            <h3>Schülertext eingeben</h3>
            <div class="grid-3 mt-12">
              <div class="field"><label>Schüler/in</label>
                <select id="gr-student">
                  <option value="">(Nicht zugeordnet)</option>
                  ${st.students.map((s) => `<option value="${s.id}" ${s.id === gradingState.studentId ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}
                </select>
              </div>
              <div class="field"><label>Niveau</label>
                <select id="gr-lvl">${C.LEVELS.map((l) => `<option ${l === gradingState.level ? 'selected' : ''}>${l}</option>`).join('')}</select>
              </div>
              <div class="field"><label>Aufgabentyp</label>
                <select id="gr-type">${['E-Mail', 'Aufsatz', 'Forumbeitrag', 'SMS / Nachricht', 'Bewerbung', 'Erörterung'].map((t) => `<option ${t === gradingState.taskType ? 'selected' : ''}>${t}</option>`).join('')}</select>
              </div>
            </div>
            <div class="field">
              <label>Text der/des Lernenden</label>
              <textarea id="gr-text" style="min-height:180px" placeholder="Hausaufgabe oder Prüfungsantwort hier einfügen …">${esc(gradingState.text)}</textarea>
            </div>
            <div class="flex-row">
              <button class="btn btn-ochre" id="btn-gr-gemini">Mit Gemini korrigieren (online)</button>
              <button class="btn btn-primary" id="btn-gr-save">Im Verlauf speichern</button>
            </div>
          </div>

          <div class="card">
            <div class="flex-between">
              <h3>Offline-Bewertungsbogen</h3>
              <span class="badge badge-level">${totalPts} / 40 Pkt. (${pct} %)</span>
            </div>
            <div class="progress-bar"><div style="width:${pct}%"></div></div>
            <div class="grid-2 mt-12">
              <div class="field"><label>Aufgabenerfüllung (0–10)</label><input type="number" min="0" max="10" data-sc="aufgabe" value="${gradingState.scores.aufgabe}"></div>
              <div class="field"><label>Kohärenz / Aufbau (0–10)</label><input type="number" min="0" max="10" data-sc="kohaerenz" value="${gradingState.scores.kohaerenz}"></div>
              <div class="field"><label>Wortschatz (0–10)</label><input type="number" min="0" max="10" data-sc="wortschatz" value="${gradingState.scores.wortschatz}"></div>
              <div class="field"><label>Strukturen / Grammatik (0–10)</label><input type="number" min="0" max="10" data-sc="strukturen" value="${gradingState.scores.strukturen}"></div>
            </div>
            <strong style="font-size:12.5px">Typische Fehler-Hinweise anklicken:</strong>
            <div class="chip-list">
              ${C.ERROR_TAGS.map((t) => `<button type="button" class="chip ${gradingState.tags.includes(t.id) ? 'selected' : ''}" data-tag="${t.id}">${esc(t.label)}</button>`).join('')}
            </div>
            <div class="flex-row">
              <button class="btn btn-sm" id="btn-gr-build">Feedback-Nachricht erstellen</button>
              ${(gradingState.offlineOutput || gradingState.aiOutput) ? '<button class="btn btn-sm" id="btn-gr-copy">Kopieren</button>' : ''}
            </div>
            ${gradingState.offlineOutput ? `<div class="ai-output">${esc(gradingState.offlineOutput)}</div>` : ''}
            ${gradingState.aiOutput ? `<div class="ai-output" style="border-color:var(--accent)"><strong>Gemini-Korrektur:</strong>\n\n${esc(gradingState.aiOutput)}</div>` : ''}
          </div>
        </div>
      `;
      bindTabs('students');

      document.getElementById('gr-student').addEventListener('change', (e) => { gradingState.studentId = e.target.value; });
      document.getElementById('gr-lvl').addEventListener('change', (e) => { gradingState.level = e.target.value; });
      document.getElementById('gr-type').addEventListener('change', (e) => { gradingState.taskType = e.target.value; });
      document.getElementById('gr-text').addEventListener('input', (e) => { gradingState.text = e.target.value; });
      root.querySelectorAll('[data-sc]').forEach((inp) => inp.addEventListener('change', (e) => {
        gradingState.scores[e.target.dataset.sc] = Math.max(0, Math.min(10, Number(e.target.value) || 0));
        renderView();
      }));
      root.querySelectorAll('[data-tag]').forEach((ch) => ch.addEventListener('click', () => {
        const id = ch.dataset.tag;
        gradingState.tags = gradingState.tags.includes(id)
          ? gradingState.tags.filter((x) => x !== id)
          : [...gradingState.tags, id];
        renderView();
      }));
      document.getElementById('btn-gr-build').addEventListener('click', () => {
        const stu = st.students.find((s) => s.id === gradingState.studentId);
        const tips = C.ERROR_TAGS.filter((t) => gradingState.tags.includes(t.id)).map((t) => `- ${t.label}: ${t.tip}`).join('\n');
        const pts = gradingState.scores.aufgabe + gradingState.scores.kohaerenz + gradingState.scores.wortschatz + gradingState.scores.strukturen;
        gradingState.offlineOutput = `Hallo ${stu ? stu.name : 'du'},\nvielen Dank für deinen Text (${gradingState.taskType}, Niveau ${gradingState.level})!\n\nBewertung: ${pts}/40 Punkten (${Math.round((pts / 40) * 100)} %)\n- Aufgabenerfüllung: ${gradingState.scores.aufgabe}/10\n- Kohärenz: ${gradingState.scores.kohaerenz}/10\n- Wortschatz: ${gradingState.scores.wortschatz}/10\n- Strukturen: ${gradingState.scores.strukturen}/10\n\nSchwerpunkte zum Üben:\n${tips || '- Sehr sauber geschrieben! Weiter so.'}\n\nMach weiter so — wir besprechen deine Fragen gern in der nächsten Stunde!`;
        renderView();
      });
      document.getElementById('btn-gr-gemini').addEventListener('click', async () => {
        if (!gradingState.text.trim()) return toast('Bitte zuerst einen Text einfügen.', true);
        const stu = st.students.find((s) => s.id === gradingState.studentId);
        const btn = document.getElementById('btn-gr-gemini');
        btn.disabled = true; btn.textContent = 'Korrigiere …';
        try {
          const res = await AI.generate(AI.buildGradingPrompt({
            studentName: stu ? stu.name : '',
            level: gradingState.level,
            taskType: gradingState.taskType,
            text: gradingState.text,
            aiLanguage: st.settings.aiLanguage
          }));
          gradingState.aiOutput = res.text;
          renderView();
          toast('Gemini-Korrektur fertig.');
        } catch (err) { toast(err.message, true); btn.disabled = false; btn.textContent = 'Mit Gemini korrigieren (online)'; }
      });
      document.getElementById('btn-gr-save').addEventListener('click', () => {
        if (!gradingState.text.trim()) return toast('Kein Text zum Speichern vorhanden.', true);
        const stu = st.students.find((s) => s.id === gradingState.studentId);
        const pts = gradingState.scores.aufgabe + gradingState.scores.kohaerenz + gradingState.scores.wortschatz + gradingState.scores.strukturen;
        st.corrections.unshift({
          id: Store.uid('cor'),
          date: new Date().toLocaleDateString('de-DE'),
          studentName: stu ? stu.name : 'Ohne Zuordnung',
          level: gradingState.level,
          taskType: gradingState.taskType,
          score: `${pts}/40`,
          originalText: gradingState.text,
          feedback: gradingState.aiOutput || gradingState.offlineOutput || 'Manuelle Bewertung gespeichert.'
        });
        Store.save();
        toast('Korrektur im Verlauf gespeichert.');
      });
      const copyBtn = document.getElementById('btn-gr-copy');
      if (copyBtn) copyBtn.addEventListener('click', () => copyText(gradingState.aiOutput || gradingState.offlineOutput));
    } else {
      root.innerHTML = `${header}
        ${st.corrections.map((c) => `
          <div class="card mb-16">
            <div class="flex-between">
              <div><strong>${esc(c.studentName)}</strong> · <span class="badge badge-level">${esc(c.level)}</span> <span class="badge">${esc(c.taskType)}</span> <span class="badge badge-ochre">${esc(c.score)}</span></div>
              <div class="flex-row"><span class="muted" style="font-size:12px">${esc(c.date)}</span><button class="btn btn-sm" data-copy-cor="${c.id}">Feedback kopieren</button><button class="btn btn-sm btn-danger" data-del-cor="${c.id}">Löschen</button></div>
            </div>
            <div class="ai-output">${esc(c.feedback)}</div>
          </div>
        `).join('') || '<div class="empty-state">Noch keine gespeicherten Korrekturen.</div>'}
      `;
      bindTabs('students');
      root.querySelectorAll('[data-copy-cor]').forEach((b) => b.addEventListener('click', () => {
        const c = st.corrections.find((x) => x.id === b.dataset.copyCor);
        if (c) copyText(c.feedback);
      }));
      root.querySelectorAll('[data-del-cor]').forEach((b) => b.addEventListener('click', () => {
        st.corrections = st.corrections.filter((x) => x.id !== b.dataset.delCor);
        Store.save(); renderView(); toast('Eintrag gelöscht.');
      }));
    }
  }

  function openStudentModal(existing) {
    const s = existing || { name: '', level: getActiveLevel(), targetExam: '', textbook: '', schedule: '', meetLink: '', notes: '' };
    openModal(existing ? 'Schüler/in bearbeiten' : 'Neue/n Schüler/in anlegen', `
      <div class="grid-2">
        <div class="field"><label>Name</label><input type="text" id="ms-name" value="${esc(s.name)}" placeholder="z. B. Salma Ahmed"></div>
        <div class="field"><label>Aktuelles Niveau</label><select id="ms-lvl">${C.LEVELS.map((l) => `<option ${l === s.level ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
      </div>
      <div class="grid-2">
        <div class="field"><label>Zielprüfung</label><input type="text" id="ms-exam" value="${esc(s.targetExam || '')}" placeholder="z. B. Goethe B1"></div>
        <div class="field"><label>Lehrwerk</label><input type="text" id="ms-book" value="${esc(s.textbook || '')}" placeholder="z. B. Menschen A2.2"></div>
      </div>
      <div class="grid-2">
        <div class="field"><label>Unterrichtszeiten</label><input type="text" id="ms-sched" value="${esc(s.schedule || '')}" placeholder="z. B. Mo & Mi · 18:00"></div>
        <div class="field"><label>Google-Meet-Link (optional)</label><input type="text" id="ms-meet" value="${esc(s.meetLink || '')}" placeholder="https://meet.google.com/..."></div>
      </div>
      <div class="field"><label>Notizen (Stärken, Schwächen, letzte Stunde)</label><textarea id="ms-notes">${esc(s.notes || '')}</textarea></div>
      <div class="modal-footer">
        <button class="btn" id="ms-cancel">Abbrechen</button>
        <button class="btn btn-primary" id="ms-save">Speichern</button>
      </div>
    `, () => {
      document.getElementById('ms-cancel').addEventListener('click', closeModal);
      document.getElementById('ms-save').addEventListener('click', () => {
        const name = document.getElementById('ms-name').value.trim();
        if (!name) return toast('Bitte einen Namen eingeben.', true);
        const payload = {
          name,
          level: document.getElementById('ms-lvl').value,
          targetExam: document.getElementById('ms-exam').value.trim(),
          textbook: document.getElementById('ms-book').value.trim(),
          schedule: document.getElementById('ms-sched').value.trim(),
          meetLink: document.getElementById('ms-meet').value.trim(),
          notes: document.getElementById('ms-notes').value.trim()
        };
        if (existing) {
          Object.assign(existing, payload);
        } else {
          Store.getState().students.unshift({ id: Store.uid('st'), placementScore: null, homeworkLog: [], createdAt: new Date().toISOString(), ...payload });
        }
        Store.save(); closeModal(); renderView(); toast('Schülerprofil gespeichert.');
      });
    });
  }

  // ---------- MODULE 5: MARKETING ----------
  function renderMarketing(root) {
    const tab = subTabs.marketing;
    const st = Store.getState();
    const header = renderTabs('marketing', [
      { id: 'templates', label: 'Vorlagen & Reels (DE / AR)' },
      { id: 'courses', label: 'Kursplaner & Mini-Landingpage' }
    ]);

    if (tab === 'templates') {
      root.innerHTML = `${header}
        <div class="card mb-16">
          <h3>Beitrag oder Reel-Skript mit Gemini erstellen (online)</h3>
          <div class="grid-3 mt-12">
            <div class="field"><label>Plattform</label><select id="ai-mk-plat"><option>Instagram Reel / TikTok</option><option>Facebook-Post</option><option>WhatsApp-Broadcast</option><option>LinkedIn</option></select></div>
            <div class="field"><label>Thema</label><input type="text" id="ai-mk-topic" placeholder="z. B. 3 Fehler im Akkusativ"></div>
            <div class="field"><label>Zielgruppe</label><input type="text" id="ai-mk-aud" value="Arabischsprachige Deutschlernende A1–B2"></div>
          </div>
          <div class="flex-row">
            <button class="btn btn-ochre" id="btn-ai-mk">Mit Gemini erstellen</button>
            ${aiDrafts.marketing ? '<button class="btn btn-sm" id="btn-copy-ai-mk">Kopieren</button>' : ''}
          </div>
          ${aiDrafts.marketing ? `<div class="ai-output">${esc(aiDrafts.marketing)}</div>` : ''}
        </div>
        <div class="grid-2">
          ${C.MARKETING_TEMPLATES.map((m) => `
            <div class="card">
              <div class="flex-between">
                <div><span class="badge badge-level">${esc(m.category)}</span> <span class="badge">${esc(m.lang)}</span></div>
                <button class="btn btn-sm btn-primary" data-copy-tpl="${m.id}">Kopieren</button>
              </div>
              <h3 class="mt-12">${esc(m.title)}</h3>
              <div class="ai-output" style="direction:${m.lang.includes('Arabisch') ? 'rtl' : 'ltr'};text-align:${m.lang.includes('Arabisch') ? 'right' : 'left'}">${esc(m.body)}</div>
            </div>
          `).join('')}
        </div>
      `;
      bindTabs('marketing');
      document.getElementById('btn-ai-mk').addEventListener('click', async () => {
        const topic = document.getElementById('ai-mk-topic').value.trim();
        if (!topic) return toast('Bitte ein Thema eingeben.', true);
        const btn = document.getElementById('btn-ai-mk');
        btn.disabled = true; btn.textContent = 'Schreibe …';
        try {
          const res = await AI.generate(AI.buildMarketingPrompt({
            platform: document.getElementById('ai-mk-plat').value,
            topic,
            audience: document.getElementById('ai-mk-aud').value.trim(),
            aiLanguage: st.settings.aiLanguage
          }));
          aiDrafts.marketing = res.text;
          renderView();
          toast('Marketing-Text erstellt.');
        } catch (err) { toast(err.message, true); btn.disabled = false; btn.textContent = 'Mit Gemini erstellen'; }
      });
      const copyBtn = document.getElementById('btn-copy-ai-mk');
      if (copyBtn) copyBtn.addEventListener('click', () => copyText(aiDrafts.marketing));
      root.querySelectorAll('[data-copy-tpl]').forEach((b) => b.addEventListener('click', () => {
        const tpl = C.MARKETING_TEMPLATES.find((x) => x.id === b.dataset.copyTpl);
        if (tpl) copyText(tpl.body);
      }));
    } else {
      root.innerHTML = `${header}
        <div class="toolbar">
          <span class="muted">Baue deine Kurspakete und exportiere eine fertige Landingpage als einzelne HTML-Datei.</span>
          <div class="toolbar-group">
            <button class="btn btn-sm" id="btn-add-course">+ Kurspaket</button>
            <button class="btn btn-primary btn-sm" id="btn-export-landing">Landingpage HTML exportieren</button>
          </div>
        </div>
        <div class="grid-3">
          ${st.courses.map((c) => {
            const total = Number(c.sessions || 0) * Number(c.pricePerSession || 0);
            return `<div class="card">
              <div class="flex-between">
                <span class="badge badge-level">${esc(c.level)}</span>
                <button class="btn btn-sm btn-danger" data-del-course="${c.id}">✕</button>
              </div>
              <h3 class="mt-12">${esc(c.name)}</h3>
              <p class="muted">${esc(c.schedule)}</p>
              <div style="font-family:var(--font-serif);font-size:22px;font-weight:700;color:var(--accent)">
                ${total.toLocaleString('de-DE')} ${esc(c.currency)}
              </div>
              <div class="muted" style="font-size:12.5px">${esc(c.sessions)} Stunden × ${esc(c.pricePerSession)} ${esc(c.currency)}</div>
            </div>`;
          }).join('')}
        </div>
      `;
      bindTabs('marketing');
      document.getElementById('btn-add-course').addEventListener('click', openAddCourseModal);
      document.getElementById('btn-export-landing').addEventListener('click', async () => {
        const html = Exp.buildLandingPageHtml({
          teacherName: st.settings.teacherName,
          teacherBio: st.settings.teacherBio,
          whatsapp: st.settings.whatsapp,
          courses: st.courses
        });
        const res = await Exp.saveTextFile('Meine-Deutschkurse-Landingpage.html', html, [{ name: 'HTML', extensions: ['html'] }]);
        if (res && res.ok) toast('Landingpage exportiert!');
      });
      root.querySelectorAll('[data-del-course]').forEach((b) => b.addEventListener('click', () => {
        st.courses = st.courses.filter((c) => c.id !== b.dataset.delCourse);
        Store.save(); renderView(); toast('Kurspaket entfernt.');
      }));
    }
  }

  function openAddCourseModal() {
    openModal('Neues Kurspaket', `
      <div class="field"><label>Kursname</label><input type="text" id="mc-name" placeholder="z. B. Abendkurs A1"></div>
      <div class="grid-2">
        <div class="field"><label>Niveau</label><input type="text" id="mc-lvl" value="A1"></div>
        <div class="field"><label>Rhythmus</label><input type="text" id="mc-sched" value="2× pro Woche · 90 Min"></div>
      </div>
      <div class="grid-3">
        <div class="field"><label>Anzahl Stunden</label><input type="number" id="mc-sess" value="12"></div>
        <div class="field"><label>Preis / Stunde</label><input type="number" id="mc-price" value="400"></div>
        <div class="field"><label>Währung</label><select id="mc-cur"><option>EGP</option><option>EUR</option><option>USD</option></select></div>
      </div>
      <div class="modal-footer">
        <button class="btn" id="mc-cancel">Abbrechen</button>
        <button class="btn btn-primary" id="mc-save">Speichern</button>
      </div>
    `, () => {
      document.getElementById('mc-cancel').addEventListener('click', closeModal);
      document.getElementById('mc-save').addEventListener('click', () => {
        const name = document.getElementById('mc-name').value.trim();
        if (!name) return toast('Bitte einen Kursnamen eingeben.', true);
        Store.getState().courses.push({
          id: Store.uid('cr'),
          name,
          level: document.getElementById('mc-lvl').value.trim(),
          schedule: document.getElementById('mc-sched').value.trim(),
          sessions: Number(document.getElementById('mc-sess').value) || 8,
          pricePerSession: Number(document.getElementById('mc-price').value) || 0,
          currency: document.getElementById('mc-cur').value
        });
        Store.save(); closeModal(); renderView(); toast('Kurspaket hinzugefügt.');
      });
    });
  }

  // ---------- SETTINGS & UPDATES ----------
  async function handleCheckUpdate() {
    if (!window.desktopAPI || !window.desktopAPI.checkForUpdates) {
      updateState = { state: 'dev', message: 'Online-Auto-Updates sind in der installierten Windows-.exe aktiv.', version: '' };
      renderView();
      return;
    }
    updateState = { state: 'checking', message: 'Suche nach Updates …', version: '' };
    renderView();
    await window.desktopAPI.checkForUpdates();
  }

  function renderSettings(root) {
    const st = Store.getState();
    root.innerHTML = `
      <div class="grid-2">
        <div class="card">
          <h3>Gemini KI-Einstellungen (online)</h3>
          <p class="muted">Dein API-Key wird lokal gespeichert${geminiStatus.encrypted ? ' und per Windows-Verschlüsselung (safeStorage) geschützt' : ''}. Er wird nie in Backups exportiert.</p>
          <div class="field">
            <label>Status: <strong>${geminiStatus.hasKey ? `Hinterlegt (${esc(geminiStatus.masked)})` : 'Nicht hinterlegt'}</strong></label>
            <input type="password" id="set-gemini-key" placeholder="Neuen Gemini API-Key eingeben (AIza…)">
          </div>
          <div class="grid-2">
            <div class="field">
              <label>Modell</label>
              <input type="text" id="set-gemini-model" value="${esc(st.settings.geminiModel)}">
            </div>
            <div class="field">
              <label>Antwortsprache der KI</label>
              <select id="set-ai-lang">
                <option value="de-ar" ${st.settings.aiLanguage === 'de-ar' ? 'selected' : ''}>Deutsch + Ägyptisch-Arabisch</option>
                <option value="de" ${st.settings.aiLanguage === 'de' ? 'selected' : ''}>Nur Deutsch</option>
              </select>
            </div>
          </div>
          <div class="flex-row">
            <button class="btn btn-primary" id="btn-save-gemini">Speichern</button>
            <button class="btn" id="btn-test-gemini">Verbindung testen</button>
            ${geminiStatus.hasKey ? '<button class="btn btn-danger btn-sm" id="btn-clear-gemini">Key entfernen</button>' : ''}
          </div>
        </div>

        <div class="card">
          <div class="flex-between">
            <h3>Online-Updates</h3>
            <span class="badge badge-level">Installiert: v${esc(appInfo.version)}</span>
          </div>
          <p class="muted mt-12">Updates werden automatisch über GitHub Releases geladen und können hier mit einem Klick installiert werden.</p>
          <div class="formula-box" style="font-family:var(--font-sans);color:var(--ink)">${esc(updateState.message)}</div>
          ${updateState.state === 'downloading' ? `<div class="progress-bar"><div style="width:${updateState.percent}%"></div></div>` : ''}
          <div class="flex-row mt-12">
            <button class="btn btn-primary" id="btn-upd-check">Nach Updates suchen</button>
            ${updateState.state === 'available' ? '<button class="btn btn-ochre" id="btn-upd-dl">Update herunterladen</button>' : ''}
            ${updateState.state === 'downloaded' ? '<button class="btn btn-ochre" id="btn-upd-inst">Neu starten &amp; installieren</button>' : ''}
          </div>
        </div>
      </div>

      <div class="grid-2 mt-20">
        <div class="card">
          <h3>Lehrerprofil (für Landingpage)</h3>
          <div class="field"><label>Dein Name</label><input type="text" id="set-tname" value="${esc(st.settings.teacherName)}"></div>
          <div class="field"><label>WhatsApp-Nummer (mit Ländercode, z. B. 2010…)</label><input type="text" id="set-wa" value="${esc(st.settings.whatsapp || '')}"></div>
          <div class="field"><label>Kurzvorstellung</label><textarea id="set-bio">${esc(st.settings.teacherBio)}</textarea></div>
          <button class="btn btn-primary" id="btn-save-profile">Profil speichern</button>
        </div>

        <div class="card">
          <h3>Backup &amp; Datensicherung (offline)</h3>
          <p class="muted">Exportiere alle Schülerprofile, Unterrichtspläne, eigene Vokabeln, Kurse und Korrekturen als JSON-Datei (ohne API-Key).</p>
          <div class="flex-row mt-12">
            <button class="btn btn-primary" id="btn-backup-export">Backup exportieren (JSON)</button>
            <button class="btn" id="btn-backup-import">Backup importieren</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('btn-save-gemini').addEventListener('click', async () => {
      const keyInput = document.getElementById('set-gemini-key').value.trim();
      st.settings.geminiModel = document.getElementById('set-gemini-model').value.trim() || 'gemini-2.5-flash';
      st.settings.aiLanguage = document.getElementById('set-ai-lang').value;
      Store.save();
      if (keyInput) {
        if (window.desktopAPI && window.desktopAPI.setGeminiKey) {
          await window.desktopAPI.setGeminiKey(keyInput);
          geminiStatus = await window.desktopAPI.getGeminiStatus();
        } else {
          localStorage.setItem('gemini_preview_key', keyInput);
          geminiStatus = { hasKey: true, masked: `${keyInput.slice(0, 4)}…${keyInput.slice(-4)}`, encrypted: false };
        }
      }
      updateConnectionUI();
      renderView();
      toast('Gemini-Einstellungen gespeichert.');
    });

    const clearBtn = document.getElementById('btn-clear-gemini');
    if (clearBtn) clearBtn.addEventListener('click', async () => {
      if (window.desktopAPI && window.desktopAPI.setGeminiKey) {
        await window.desktopAPI.setGeminiKey('');
        geminiStatus = await window.desktopAPI.getGeminiStatus();
      } else {
        localStorage.removeItem('gemini_preview_key');
        geminiStatus = { hasKey: false, masked: '', encrypted: false };
      }
      updateConnectionUI();
      renderView();
      toast('Gemini API-Key entfernt.');
    });

    document.getElementById('btn-test-gemini').addEventListener('click', async () => {
      const btn = document.getElementById('btn-test-gemini');
      btn.disabled = true; btn.textContent = 'Teste …';
      try {
        const keyOverride = document.getElementById('set-gemini-key').value.trim() || undefined;
        const model = document.getElementById('set-gemini-model').value.trim() || 'gemini-2.5-flash';
        const res = await AI.generate({ prompt: 'Antworte nur mit: Verbindung erfolgreich!', model, apiKeyOverride: keyOverride });
        toast(`Gemini antwortet: ${res.text.slice(0, 60)}`);
      } catch (err) { toast(err.message, true); }
      finally { btn.disabled = false; btn.textContent = 'Verbindung testen'; }
    });

    document.getElementById('btn-upd-check').addEventListener('click', handleCheckUpdate);
    const dlBtn = document.getElementById('btn-upd-dl');
    if (dlBtn) dlBtn.addEventListener('click', () => window.desktopAPI && window.desktopAPI.downloadUpdate());
    const instBtn = document.getElementById('btn-upd-inst');
    if (instBtn) instBtn.addEventListener('click', () => window.desktopAPI && window.desktopAPI.installUpdate());

    document.getElementById('btn-save-profile').addEventListener('click', () => {
      st.settings.teacherName = document.getElementById('set-tname').value.trim() || 'Deutschlehrer/in';
      st.settings.whatsapp = document.getElementById('set-wa').value.trim();
      st.settings.teacherBio = document.getElementById('set-bio').value.trim();
      Store.save();
      toast('Lehrerprofil gespeichert.');
    });

    document.getElementById('btn-backup-export').addEventListener('click', async () => {
      const data = JSON.stringify(Store.exportBackupObject(), null, 2);
      const res = await Exp.saveTextFile(`DeutschLehrer-Backup-${new Date().toISOString().slice(0, 10)}.json`, data, [{ name: 'JSON', extensions: ['json'] }]);
      if (res && res.ok) toast('Backup gespeichert.');
    });

    document.getElementById('btn-backup-import').addEventListener('click', async () => {
      if (window.desktopAPI && window.desktopAPI.openBackupFile) {
        const res = await window.desktopAPI.openBackupFile();
        if (!res || !res.ok) return;
        try {
          await Store.replaceState(JSON.parse(res.content));
          renderGlobalLevelSwitcher();
          renderView();
          toast('Backup erfolgreich importiert!');
        } catch { toast('Ungültige Backup-Datei.', true); }
      } else {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = async () => {
          const file = input.files && input.files[0];
          if (!file) return;
          try {
            const text = await file.text();
            await Store.replaceState(JSON.parse(text));
            renderGlobalLevelSwitcher();
            renderView();
            toast('Backup erfolgreich importiert!');
          } catch { toast('Ungültige Backup-Datei.', true); }
        };
        input.click();
      }
    });
  }

  function renderView() {
    const root = document.getElementById('content');
    if (currentView === 'home') renderHome(root);
    else if (currentView === 'curriculum') renderCurriculum(root);
    else if (currentView === 'exercises') renderExercises(root);
    else if (currentView === 'interactive') renderInteractive(root);
    else if (currentView === 'students') renderStudents(root);
    else if (currentView === 'marketing') renderMarketing(root);
    else if (currentView === 'settings') renderSettings(root);
  }

  async function bootstrap() {
    await Store.init();
    if (window.desktopAPI) {
      appInfo = await window.desktopAPI.getAppInfo();
      geminiStatus = await window.desktopAPI.getGeminiStatus();
      window.desktopAPI.onUpdateStatus((status) => {
        updateState = { ...updateState, ...status };
        if (currentView === 'settings' || currentView === 'home') renderView();
        if (status.state === 'available' || status.state === 'downloaded') toast(status.message);
      });
    } else {
      const k = localStorage.getItem('gemini_preview_key') || '';
      geminiStatus = { hasKey: Boolean(k), masked: k ? `${k.slice(0, 4)}…${k.slice(-4)}` : '', encrypted: false };
    }

    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => navigate(btn.dataset.view));
    });

    window.addEventListener('online', updateConnectionUI);
    window.addEventListener('offline', updateConnectionUI);
    document.addEventListener('keydown', (e) => {
      if (currentView === 'interactive' && subTabs.interactive === 'flashcards') {
        const tag = (e.target && e.target.tagName) || '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        if (e.key === ' ') { e.preventDefault(); fcState.flipped = !fcState.flipped; renderView(); }
        if (e.key === 'ArrowRight' && fcState.deck.length) { fcState.index = (fcState.index + 1) % fcState.deck.length; fcState.flipped = false; renderView(); }
        if (e.key === 'ArrowLeft' && fcState.deck.length) { fcState.index = (fcState.index - 1 + fcState.deck.length) % fcState.deck.length; fcState.flipped = false; renderView(); }
      }
    });

    renderGlobalLevelSwitcher();
    updateConnectionUI();
    navigate('home');
  }

  document.addEventListener('DOMContentLoaded', bootstrap);
})();
