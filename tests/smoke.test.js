const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');

function loadBrowserScript(relPath, context) {
  const full = path.join(ROOT, relPath);
  const code = fs.readFileSync(full, 'utf-8');
  vm.runInContext(code, context, { filename: full });
}

function createMockContext() {
  const ctx = {
    window: {},
    console,
    Date,
    Math,
    JSON,
    URL,
    Blob: class {},
    setTimeout,
    clearTimeout,
    encodeURIComponent
  };
  ctx.window = ctx;
  return vm.createContext(ctx);
}

test('curriculum covers all 6 CEFR levels A1–C2 completely', () => {
  const ctx = createMockContext();
  loadBrowserScript('renderer/data/curriculum.js', ctx);
  const C = ctx.CURRICULUM;

  assert.deepEqual(Array.from(C.LEVELS), ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']);
  for (const lvl of C.LEVELS) {
    assert.ok(C.LEVEL_META[lvl], `Missing LEVEL_META for ${lvl}`);
    assert.ok(C.VOCABULARY.filter((v) => v.level === lvl).length >= 6, `Too few vocab items for ${lvl}`);
    assert.ok(C.GRAMMAR.filter((g) => g.level === lvl).length >= 2, `Too few grammar sheets for ${lvl}`);
    assert.ok(C.LESSON_PLANS.filter((p) => p.level === lvl).length >= 1, `Missing lesson plan for ${lvl}`);
    assert.ok(C.READINGS.filter((r) => r.level === lvl).length >= 1, `Missing reading for ${lvl}`);
    assert.ok(C.EXERCISES.filter((e) => e.level === lvl).length >= 1, `Missing exercise for ${lvl}`);
    assert.ok(C.EXAM_PROMPTS.filter((e) => e.level === lvl).length >= 1, `Missing exam prompt for ${lvl}`);
    assert.ok(C.PLACEMENT_QUESTIONS.filter((q) => q.level === lvl).length >= 3, `Too few placement questions for ${lvl}`);
  }
});

test('exporters generate valid self-contained HTML and CSV with escaping', () => {
  const ctx = createMockContext();
  loadBrowserScript('renderer/data/curriculum.js', ctx);
  loadBrowserScript('renderer/js/exporters.js', ctx);
  const Exp = ctx.StudioExporters;
  const C = ctx.CURRICULUM;

  const fcHtml = Exp.buildStudentFlashcardsHtml(C.VOCABULARY.slice(0, 5), 'Test <Deck>');
  assert.match(fcHtml, /^<!DOCTYPE html>/);
  assert.match(fcHtml, /Test &lt;Deck&gt;/);
  assert.match(fcHtml, /Tisch/);

  const gameHtml = Exp.buildStudentArticleGameHtml(C.VOCABULARY, 'Artikel-Spiel');
  assert.match(gameHtml, /btn|der|die|das/);
  assert.match(gameHtml, /function guess/);

  const wsHtml = Exp.buildWorksheetHtml({
    title: 'Übung A1',
    level: 'A1',
    sections: [C.EXERCISES[0]],
    includeSolutions: true
  });
  assert.match(wsHtml, /Lösung:/);

  const lpHtml = Exp.buildLessonPlanHtml(C.LESSON_PLANS[0]);
  assert.match(lpHtml, /Hausaufgabe:/);

  const csv = Exp.buildVocabCsv(C.VOCABULARY.slice(0, 3));
  assert.ok(csv.startsWith('\uFEFFNiveau;Thema;Artikel;Wort;'));

  const landing = Exp.buildLandingPageHtml({
    teacherName: 'Herr Muster',
    teacherBio: 'Online Deutsch',
    whatsapp: '+20 100 123 4567',
    courses: C.DEFAULT_COURSES
  });
  assert.match(landing, /https:\/\/wa\.me\/201001234567/);
  assert.match(landing, /Herr Muster/);
});

test('package.json, main.js, and preload.js are consistent and valid JS', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf-8'));
  assert.equal(pkg.main, 'main.js');
  assert.ok(pkg.build && pkg.build.win && pkg.build.win.target);
  assert.ok(pkg.dependencies['electron-updater']);

  const mainCode = fs.readFileSync(path.join(ROOT, 'main.js'), 'utf-8');
  const preloadCode = fs.readFileSync(path.join(ROOT, 'preload.js'), 'utf-8');
  new vm.Script(mainCode, { filename: 'main.js' });
  new vm.Script(preloadCode, { filename: 'preload.js' });

  // Every ipcRenderer.invoke channel in preload must have a matching ipcMain.handle in main
  const invoked = [...preloadCode.matchAll(/ipcRenderer\.invoke\('([^']+)'/g)].map((m) => m[1]);
  assert.ok(invoked.length >= 10);
  for (const ch of invoked) {
    assert.ok(mainCode.includes(`ipcMain.handle('${ch}'`), `Missing ipcMain.handle for ${ch}`);
  }
});
