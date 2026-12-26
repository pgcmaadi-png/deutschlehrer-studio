(function () {
  const STORAGE_KEY = 'deutschlehrer_studio_state_v1';

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function createInitialState() {
    const C = window.CURRICULUM;
    return {
      schemaVersion: 1,
      activeLevel: 'A1',
      settings: {
        teacherName: 'Deutschlehrer/in',
        teacherBio: 'Online-Deutschunterricht für A1–C2 mit Fokus auf aktives Sprechen, klare Grammatik und erfolgreiche Prüfungsvorbereitung (Goethe, telc, ÖSD, TestDaF).',
        whatsapp: '',
        geminiModel: 'gemini-2.5-flash',
        aiLanguage: 'de-ar'
      },
      customVocab: [],
      lessonPlans: clone(C.LESSON_PLANS),
      students: [
        {
          id: 'st-demo-1',
          name: 'Beispiel-Schülerin',
          level: 'A2',
          targetExam: 'Goethe-Zertifikat B1',
          textbook: 'Menschen A2',
          schedule: 'Di & Do · 19:00 Uhr',
          meetLink: '',
          notes: 'Hier kannst du Lernziele, Stärken und nächste Themen aus Google Meet notieren.',
          placementScore: null,
          homeworkLog: [],
          createdAt: new Date().toISOString()
        }
      ],
      corrections: [],
      courses: clone(C.DEFAULT_COURSES),
      flashcardStats: {}
    };
  }

  let state = createInitialState();

  function mergeWithDefaults(loaded) {
    const base = createInitialState();
    if (!loaded || typeof loaded !== 'object') return base;
    return {
      ...base,
      ...loaded,
      settings: { ...base.settings, ...(loaded.settings || {}) },
      customVocab: Array.isArray(loaded.customVocab) ? loaded.customVocab : base.customVocab,
      lessonPlans: Array.isArray(loaded.lessonPlans) && loaded.lessonPlans.length ? loaded.lessonPlans : base.lessonPlans,
      students: Array.isArray(loaded.students) ? loaded.students : base.students,
      corrections: Array.isArray(loaded.corrections) ? loaded.corrections : base.corrections,
      courses: Array.isArray(loaded.courses) && loaded.courses.length ? loaded.courses : base.courses,
      flashcardStats: loaded.flashcardStats && typeof loaded.flashcardStats === 'object' ? loaded.flashcardStats : {}
    };
  }

  async function init() {
    try {
      if (window.desktopAPI && window.desktopAPI.loadStore) {
        const loaded = await window.desktopAPI.loadStore();
        state = mergeWithDefaults(loaded);
      } else {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) state = mergeWithDefaults(JSON.parse(raw));
      }
    } catch {
      state = createInitialState();
    }
    return state;
  }

  let saveTimer = null;
  async function persistNow() {
    if (window.desktopAPI && window.desktopAPI.saveStore) {
      await window.desktopAPI.saveStore(state);
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  }

  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      persistNow().catch(() => {});
    }, 150);
  }

  function getAllVocab() {
    return [...window.CURRICULUM.VOCABULARY, ...state.customVocab];
  }

  function uid(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  }

  window.StudioStore = {
    init,
    getState: () => state,
    save,
    persistNow,
    replaceState: async (next) => {
      state = mergeWithDefaults(next);
      await persistNow();
      return state;
    },
    getAllVocab,
    uid,
    exportBackupObject: () => clone(state)
  };
})();
