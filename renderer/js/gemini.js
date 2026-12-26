(function () {
  function getLanguageInstruction(pref) {
    if (pref === 'de') return 'Antworte klar und präzise auf Deutsch.';
    return 'Antworte auf Deutsch und ergänze hilfreiche kurze Erklärhinweise auf Ägyptisch-Arabisch (العامية المصرية), wo es für arabischsprachige Deutschlernende sinnvoll ist.';
  }

  async function generate({ prompt, systemInstruction, model, apiKeyOverride }) {
    if (!navigator.onLine) {
      throw new Error('Du bist gerade offline. Gemini-Funktionen benötigen eine Internetverbindung.');
    }
    const state = window.StudioStore.getState();
    const chosenModel = model || state.settings.geminiModel || 'gemini-2.5-flash';

    if (window.desktopAPI && window.desktopAPI.generateWithGemini) {
      const res = await window.desktopAPI.generateWithGemini({
        prompt,
        systemInstruction,
        model: chosenModel,
        apiKeyOverride
      });
      if (!res.ok) throw new Error(res.error || 'Unbekannter Gemini-Fehler.');
      return res;
    }

    // Fallback when previewed in a standard browser
    const key = (apiKeyOverride || localStorage.getItem('gemini_preview_key') || '').trim();
    if (!key) {
      throw new Error('Kein Gemini API-Key hinterlegt. Bitte in den Einstellungen eintragen.');
    }
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(chosenModel)}:generateContent`;
    const body = {
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.7 }
    };
    if (systemInstruction) {
      body.systemInstruction = { parts: [{ text: systemInstruction }] };
    }
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify(body)
    });
    const json = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(`Gemini-Fehler: ${json?.error?.message || response.status}`);
    }
    const text = json?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('').trim();
    if (!text) throw new Error('Gemini hat keine Antwort zurückgegeben.');
    return { ok: true, text, model: chosenModel };
  }

  function buildLessonPrompt({ level, topic, duration, textbook, aiLanguage }) {
    return {
      systemInstruction: `Du bist ein erfahrener DaF-Didaktiker (Deutsch als Fremdsprache) für Online-Unterricht (Google Meet / Zoom). ${getLanguageInstruction(aiLanguage)}`,
      prompt: `Erstelle einen strukturierten Unterrichtsplan für das Niveau ${level} (GER).
Thema: ${topic}
Dauer: ${duration} Minuten
Lehrwerk/Bezug: ${textbook || 'frei'}

Gliedere übersichtlich in:
1. Lernziele (2–3 klare Punkte)
2. Ablauf mit Zeitangaben (Einstieg, Erarbeitung, Übung, Transfer/Sprechen, Abschluss)
3. Wichtiger Wortschatz (mit Artikel der/die/das & Plural)
4. 1 kurze interaktive Online-Aktivität
5. Konkrete Hausaufgabe`
    };
  }

  function buildExercisePrompt({ level, topic, exerciseType, count, aiLanguage }) {
    return {
      systemInstruction: `Du erstellst fehlerfreie DaF-Arbeitsblätter mit klarem Lösungsschlüssel. ${getLanguageInstruction(aiLanguage)}`,
      prompt: `Erstelle ${count || 6} Aufgaben vom Typ „${exerciseType}“ für das Niveau ${level} zum Thema „${topic}“.
Formatiere sauber nummeriert und füge am Ende einen getrennten Abschnitt „Lösungsschlüssel“ hinzu.`
    };
  }

  function buildReadingPrompt({ level, topic, textType, aiLanguage }) {
    return {
      systemInstruction: `Du bist DaF-Autor für authentische, niveauangemessene Lesetexte und Dialoge. ${getLanguageInstruction(aiLanguage)}`,
      prompt: `Schreibe einen ${textType || 'Lesetext'} auf Niveau ${level} zum Thema „${topic}“.
Ergänze:
- 3 Verständnisfragen
- 2 Sprechimpulse für die Diskussion im Online-Unterricht
- Lösungen zu den Verständnisfragen`
    };
  }

  function buildGradingPrompt({ studentName, level, taskType, text, aiLanguage }) {
    return {
      systemInstruction: `Du bist ein wertschätzender, aber präziser Prüfer für Goethe-, telc-, ÖSD- und TestDaF-Schreibaufgaben. ${getLanguageInstruction(aiLanguage)}`,
      prompt: `Korrigiere den folgenden Text eines Deutschlernenden.
Schüler/in: ${studentName || 'Lernende/r'}
Niveau: ${level}
Aufgabentyp: ${taskType}

Text:
"""
${text}
"""

Strukturiere deine Antwort in:
1. Geschätzte Bewertung nach Kriterien (Aufgabenerfüllung, Kohärenz, Wortschatz, Strukturen — jeweils 0–10 Punkte + Gesamteindruck)
2. Korrigierte Version (sauber und natürlich auf Niveau ${level})
3. Wichtigste Fehler & Erklärungen (Original → Korrektur + kurzer Grund)
4. Direkt versendbare, motivierende Rückmeldung an die/den Lernende/n`
    };
  }

  function buildMarketingPrompt({ platform, topic, audience, aiLanguage }) {
    return {
      systemInstruction: `Du bist Content-Strategist für Online-Sprachlehrer (Zielgruppe arabischsprachige Deutschlernende). ${getLanguageInstruction(aiLanguage)}`,
      prompt: `Erstelle einen überzeugenden Beitrag / ein Skript für „${platform}“.
Thema: ${topic}
Zielgruppe: ${audience || 'Studierende & Berufstätige (A1–B2)'}
Füge einen starken Einstieg (Hook), klaren Mehrwert und einen freundlichen Call-to-Action (Probestunde / Nachricht) hinzu.`
    };
  }

  window.GeminiAI = {
    generate,
    buildLessonPrompt,
    buildExercisePrompt,
    buildReadingPrompt,
    buildGradingPrompt,
    buildMarketingPrompt
  };
})();
