(function () {
  const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

  const LEVEL_META = {
    A1: { name: 'Anfänger', desc: 'Grundlagen, Alltag, Vorstellung & einfache Sätze', hours: '60–80 UE', book: 'Menschen A1 / Netzwerk neu A1', exam: 'Goethe-Zertifikat A1 / telc A1' },
    A2: { name: 'Grundlagen', desc: 'Alltagssituationen, Vergangenheit (Perfekt) & Dativ', hours: '80–100 UE', book: 'Menschen A2 / Netzwerk neu A2', exam: 'Goethe-Zertifikat A2 / telc A2' },
    B1: { name: 'Mittelstufe Start', desc: 'Selbstständige Sprachverwendung, Meinung & Beruf', hours: '120–160 UE', book: 'Menschen B1 / Netzwerk neu B1', exam: 'Goethe-Zertifikat B1 / telc B1 / ÖSD B1' },
    B2: { name: 'Selbstständig', desc: 'Diskussionen, komplexe Grammatik & Studium/Arbeit', hours: '160–200 UE', book: 'Aspekte neu B2 / Sicher! B2', exam: 'Goethe-Zertifikat B2 / telc B2 / TestDaF TDN 3–4' },
    C1: { name: 'Fortgeschritten', desc: 'Wissenschaft, präzise Argumentation & Nuancen', hours: '200+ UE', book: 'Aspekte neu C1 / Erkundungen C1', exam: 'Goethe-Zertifikat C1 / telc C1 Hochschule / TestDaF 4–5' },
    C2: { name: 'Exzellenz', desc: 'Nahezu muttersprachliche Präzision & Stilistik', hours: 'Individuell', book: 'Erkundungen C2 / Authentische Texte', exam: 'Goethe-Zertifikat C2 (GDS)' }
  };

  const VOCABULARY = [
    // A1
    { id: 'v-a1-1', level: 'A1', topic: 'Alltag', article: 'der', word: 'Tisch', plural: 'die Tische', arabic: 'طاولة', english: 'table', example: 'Der Tisch steht in der Küche.' },
    { id: 'v-a1-2', level: 'A1', topic: 'Alltag', article: 'die', word: 'Wohnung', plural: 'die Wohnungen', arabic: 'شقة', english: 'apartment', example: 'Unsere Wohnung ist hell und ruhig.' },
    { id: 'v-a1-3', level: 'A1', topic: 'Alltag', article: 'das', word: 'Zimmer', plural: 'die Zimmer', arabic: 'غرفة', english: 'room', example: 'Das Zimmer hat einen Balkon.' },
    { id: 'v-a1-4', level: 'A1', topic: 'Arbeit', article: 'der', word: 'Beruf', plural: 'die Berufe', arabic: 'مهنة', english: 'profession', example: 'Was sind Sie von Beruf?' },
    { id: 'v-a1-5', level: 'A1', topic: 'Essen', article: 'das', word: 'Brot', plural: 'die Brote', arabic: 'خبز', english: 'bread', example: 'Ich kaufe frisches Brot beim Bäcker.' },
    { id: 'v-a1-6', level: 'A1', topic: 'Zeit', article: 'die', word: 'Stunde', plural: 'die Stunden', arabic: 'ساعة زمنية / حصة', english: 'hour / lesson', example: 'Der Unterricht dauert eine Stunde.' },
    { id: 'v-a1-7', level: 'A1', topic: 'Familie', article: 'der', word: 'Bruder', plural: 'die Brüder', arabic: 'أخ', english: 'brother', example: 'Mein Bruder wohnt in Kairo.' },
    { id: 'v-a1-8', level: 'A1', topic: 'Stadt', article: 'der', word: 'Bahnhof', plural: 'die Bahnhöfe', arabic: 'محطة قطار', english: 'train station', example: 'Der Bahnhof liegt links neben dem Park.' },
    { id: 'v-a1-9', level: 'A1', topic: 'Schule', article: 'das', word: 'Buch', plural: 'die Bücher', arabic: 'كتاب', english: 'book', example: 'Öffnen Sie bitte das Buch auf Seite zehn.' },
    { id: 'v-a1-10', level: 'A1', topic: 'Alltag', article: 'die', word: 'Frage', plural: 'die Fragen', arabic: 'سؤال', english: 'question', example: 'Ich habe eine Frage zur Hausaufgabe.' },
    // A2
    { id: 'v-a2-1', level: 'A2', topic: 'Reisen', article: 'der', word: 'Flughafen', plural: 'die Flughäfen', arabic: 'مطار', english: 'airport', example: 'Wir müssen zwei Stunden vorher am Flughafen sein.' },
    { id: 'v-a2-2', level: 'A2', topic: 'Gesundheit', article: 'der', word: 'Termin', plural: 'die Termine', arabic: 'موعد', english: 'appointment', example: 'Ich habe morgen einen Termin beim Arzt.' },
    { id: 'v-a2-3', level: 'A2', topic: 'Einkaufen', article: 'die', word: 'Quittung', plural: 'die Quittungen', arabic: 'إيصال / فاتورة', english: 'receipt', example: 'Brauchen Sie die Quittung?' },
    { id: 'v-a2-4', level: 'A2', topic: 'Arbeit', article: 'das', word: 'Büro', plural: 'die Büros', arabic: 'مكتب', english: 'office', example: 'Montags arbeite ich im Büro, dienstags von zu Hause.' },
    { id: 'v-a2-5', level: 'A2', topic: 'Wohnen', article: 'die', word: 'Miete', plural: 'die Mieten', arabic: 'إيجار', english: 'rent', example: 'Die Miete kostet 650 Euro warm.' },
    { id: 'v-a2-6', level: 'A2', topic: 'Alltag', article: 'der', word: 'Alltag', plural: '–', arabic: 'الحياة اليومية', english: 'everyday life', example: 'Mein Alltag beginnt um halb sieben.' },
    { id: 'v-a2-7', level: 'A2', topic: 'Verkehr', article: 'die', word: 'Verspätung', plural: 'die Verspätungen', arabic: 'تأخير', english: 'delay', example: 'Der Zug hat leider zwanzig Minuten Verspätung.' },
    { id: 'v-a2-8', level: 'A2', topic: 'Medien', article: 'das', word: 'Gerät', plural: 'die Geräte', arabic: 'جهاز', english: 'device', example: 'Dieses Gerät ist sehr einfach zu bedienen.' },
    // B1
    { id: 'v-b1-1', level: 'B1', topic: 'Beruf', article: 'die', word: 'Bewerbung', plural: 'die Bewerbungen', arabic: 'طلب توظيف', english: 'job application', example: 'Er hat gestern seine Bewerbung abgeschickt.' },
    { id: 'v-b1-2', level: 'B1', topic: 'Umwelt', article: 'die', word: 'Umwelt', plural: '–', arabic: 'البيئة', english: 'environment', example: 'Wir sollten mehr für den Schutz der Umwelt tun.' },
    { id: 'v-b1-3', level: 'B1', topic: 'Gesellschaft', article: 'der', word: 'Unterschied', plural: 'die Unterschiede', arabic: 'فرق / اختلاف', english: 'difference', example: 'Es gibt einen großen Unterschied zwischen Theorie und Praxis.' },
    { id: 'v-b1-4', level: 'B1', topic: 'Bildung', article: 'die', word: 'Erfahrung', plural: 'die Erfahrungen', arabic: 'خبرة / تجربة', english: 'experience', example: 'Sie hat viel Erfahrung im Unterrichten gesammelt.' },
    { id: 'v-b1-5', level: 'B1', topic: 'Kommunikation', article: 'das', word: 'Gespräch', plural: 'die Gespräche', arabic: 'محادثة / مقابلة', english: 'conversation', example: 'Das Gespräch mit dem Chef lief sehr positiv.' },
    { id: 'v-b1-6', level: 'B1', topic: 'Alltag', article: 'der', word: 'Vorschlag', plural: 'die Vorschläge', arabic: 'اقتراح', english: 'suggestion', example: 'Das ist ein guter Vorschlag, den wir ausprobieren können.' },
    { id: 'v-b1-7', level: 'B1', topic: 'Medien', article: 'der', word: 'Vorteil', plural: 'die Vorteile', arabic: 'ميزة', english: 'advantage', example: 'Ein großer Vorteil des Online-Lernens ist die Flexibilität.' },
    { id: 'v-b1-8', level: 'B1', topic: 'Gesundheit', article: 'die', word: 'Bewegung', plural: 'die Bewegungen', arabic: 'حركة / نشاط بدني', english: 'movement / exercise', example: 'Regelmäßige Bewegung hält Körper und Geist fit.' },
    // B2
    { id: 'v-b2-1', level: 'B2', topic: 'Wirtschaft', article: 'die', word: 'Nachhaltigkeit', plural: '–', arabic: 'الاستدامة', english: 'sustainability', example: 'Nachhaltigkeit spielt in modernen Unternehmen eine zentrale Rolle.' },
    { id: 'v-b2-2', level: 'B2', topic: 'Gesellschaft', article: 'der', word: 'Wandel', plural: '–', arabic: 'تحوّل / تغيّر', english: 'transformation / change', example: 'Der demografische Wandel verändert den Arbeitsmarkt.' },
    { id: 'v-b2-3', level: 'B2', topic: 'Studium', article: 'die', word: 'Voraussetzung', plural: 'die Voraussetzungen', arabic: 'شرط / متطلب أساسي', english: 'prerequisite', example: 'Gute Deutschkenntnisse sind eine wichtige Voraussetzung.' },
    { id: 'v-b2-4', level: 'B2', topic: 'Argumentation', article: 'das', word: 'Argument', plural: 'die Argumente', arabic: 'حجة / دليل', english: 'argument', example: 'Ihr Argument überzeugt mich vollkommen.' },
    { id: 'v-b2-5', level: 'B2', topic: 'Arbeitswelt', article: 'die', word: 'Herausforderung', plural: 'die Herausforderungen', arabic: 'تحدٍ', english: 'challenge', example: 'Die Digitalisierung stellt viele Firmen vor große Herausforderungen.' },
    { id: 'v-b2-6', level: 'B2', topic: 'Politik', article: 'der', word: 'Kompromiss', plural: 'die Kompromisse', arabic: 'حل وسط', english: 'compromise', example: 'Nach langen Verhandlungen fanden beide Seiten einen Kompromiss.' },
    // C1
    { id: 'v-c1-1', level: 'C1', topic: 'Wissenschaft', article: 'die', word: 'Erkenntnis', plural: 'die Erkenntnisse', arabic: 'نتيجة علمية / إدراك', english: 'insight / finding', example: 'Die Studie liefert überraschende Erkenntnisse über das Sprachlernen.' },
    { id: 'v-c1-2', level: 'C1', topic: 'Argumentation', article: 'der', word: 'Einfluss', plural: 'die Einflüsse', arabic: 'تأثير', english: 'influence', example: 'Welchen Einfluss üben soziale Medien auf das Leseverhalten aus?' },
    { id: 'v-c1-3', level: 'C1', topic: 'Recht/Politik', article: 'die', word: 'Maßnahme', plural: 'die Maßnahmen', arabic: 'إجراء / تدبير', english: 'measure', example: 'Diese Maßnahme trägt zur Entlastung des Verkehrs bei.' },
    { id: 'v-c1-4', level: 'C1', topic: 'Kultur', article: 'das', word: 'Phänomen', plural: 'die Phänomene', arabic: 'ظاهرة', english: 'phenomenon', example: 'Dieses sprachliche Phänomen lässt sich häufig beobachten.' },
    { id: 'v-c1-5', level: 'C1', topic: 'Wissenschaft', article: 'die', word: 'Auswirkung', plural: 'die Auswirkungen', arabic: 'أثر / انعكاس', english: 'impact / effect', example: 'Die langfristigen Auswirkungen sind noch nicht absehbar.' },
    { id: 'v-c1-6', level: 'C1', topic: 'Stil', article: 'die', word: 'Stellungnahme', plural: 'die Stellungnahmen', arabic: 'بيان / إبداء رأي', english: 'statement / position paper', example: 'Eine fundierte Stellungnahme erfordert beide Perspektiven.' },
    // C2
    { id: 'v-c2-1', level: 'C2', topic: 'Rhetorik', article: 'die', word: 'Tragweite', plural: '–', arabic: 'مدى / خطورة وأهمية', english: 'far-reaching significance', example: 'Die Tragweite dieser Entscheidung wurde anfangs unterschätzt.' },
    { id: 'v-c2-2', level: 'C2', topic: 'Stilistik', article: 'das', word: 'Fingerspitzengefühl', plural: '–', arabic: 'لباقة ودقة وحس مرهف', english: 'tact / sensitivity', example: 'Im interkulturellen Austausch ist viel Fingerspitzengefühl gefragt.' },
    { id: 'v-c2-3', level: 'C2', topic: 'Philosophie', article: 'der', word: 'Paradigmenwechsel', plural: 'die Paradigmenwechsel', arabic: 'تحوّل جذري في النموذج الفكري', english: 'paradigm shift', example: 'In der Fremdsprachendidaktik vollzieht sich ein Paradigmenwechsel.' },
    { id: 'v-c2-4', level: 'C2', topic: 'Wissenschaft', article: 'die', word: 'Plausibilität', plural: '–', arabic: 'مصداقية / معقولية', english: 'plausibility', example: 'Die Plausibilität der Hypothese wird kritisch hinterfragt.' },
    { id: 'v-c2-5', level: 'C2', topic: 'Rhetorik', article: 'der', word: 'Spielraum', plural: 'die Spielräume', arabic: 'هامش حرية / مجال', english: 'leeway / scope', example: 'Der Vertrag lässt nur wenig Spielraum für Neuverhandlungen.' },
    { id: 'v-c2-6', level: 'C2', topic: 'Sprache', article: 'die', word: 'Unverbindlichkeit', plural: '–', arabic: 'عدم الالتزام', english: 'non-binding nature', example: 'Er kritisierte die Unverbindlichkeit der abgegebenen Versprechen.' }
  ];

  const GRAMMAR = [
    {
      id: 'g-a1-1', level: 'A1', title: 'Satzbau im Aussagesatz (Position 2)',
      summary: 'Das konjugierte Verb steht im deutschen Hauptsatz fast immer an Position 2.',
      formula: 'Subjekt / Zeit / Ort + VERB (Pos. 2) + Rest',
      examples: ['Ich lerne heute Deutsch.', 'Heute lerne ich Deutsch.', 'Am Abend sehe ich einen Film.'],
      arTip: 'بالعربي ممكن نبدأ بالفعل، لكن في الألماني لازم الفعل المصرف يكون في المركز التاني دايماً حتى لو بدأنا بالوقت أو المكان!'
    },
    {
      id: 'g-a1-2', level: 'A1', title: 'Bestimmte Artikel & Akkusativ',
      summary: 'Im Akkusativ ändert sich nur der maskuline Artikel: der → den, ein → einen.',
      formula: 'der → den | die → die | das → das | plural: die → die',
      examples: ['Ich sehe den Mann.', 'Wir kaufen eine Lampe.', 'Er liest das Buch.'],
      arTip: 'أسهل طريقة: افتكر إن الوحيد اللي بيتغير في الـ Akkusativ هو المذكر (der → den). الباقي ثابت.'
    },
    {
      id: 'g-a2-1', level: 'A2', title: 'Perfekt mit haben und sein',
      summary: 'Das Perfekt bildet die gesprochene Vergangenheit aus Hilfsverb (Pos. 2) + Partizip II (Satzende).',
      formula: 'haben / sein (Pos. 2) + … + Partizip II (Ende)',
      examples: ['Ich habe gestern Pizza gegessen.', 'Wir sind nach Alexandria gefahren.', 'Sie ist früh aufgestanden.'],
      arTip: 'نستخدم sein مع أفعال الحركة وتغيّر المكان أو الحالة (fahren, gehen, fliegen, aufstehen, einschlafen)، وباقي الأفعال غالباً haben.'
    },
    {
      id: 'g-a2-2', level: 'A2', title: 'Nebensätze mit weil und dass',
      summary: 'Nach weil und dass wandert das konjugierte Verb ganz ans Ende des Nebensatzes.',
      formula: 'Hauptsatz, weil/dass + Subjekt + … + VERB (Ende).',
      examples: ['Ich lerne Deutsch, weil ich in Berlin arbeiten möchte.', 'Er sagt, dass er morgen keine Zeit hat.'],
      arTip: 'لاحظ الفاصلة (Komma) الإجبارية قبل weil و dass — ودايماً نرسل الفعل لآخر الجملة.'
    },
    {
      id: 'g-b1-1', level: 'B1', title: 'Konjunktiv II für Wünsche & Höflichkeit',
      summary: 'Mit würde + Infinitiv oder Formen wie hätte, wäre, könnte drücken wir Wünsche, Ratschläge und höfliche Bitten aus.',
      formula: 'Subjekt + würde / hätte / wäre / könnte + … + Infinitiv',
      examples: ['Könnten Sie das bitte wiederholen?', 'Ich hätte gern mehr Zeit.', 'An deiner Stelle würde ich früher buchen.'],
      arTip: 'في المواقف الرسمية والمطاعم والمقابلات، استخدام könnte / würde بيخلي كلامك أرقى وأكثر أدباً بكتير من الصيغة المباشرة.'
    },
    {
      id: 'g-b1-2', level: 'B1', title: 'Relativsätze (Nominativ, Akkusativ, Dativ)',
      summary: 'Das Relativpronomen richtet sich im Genus und Numerus nach dem Bezugswort, im Kasus nach seiner Funktion im Relativsatz.',
      formula: 'Bezugswort, Relativpronomen + … + VERB.',
      examples: ['Das ist die Lehrerin, die mir sehr hilft.', 'Der Kurs, den ich besuche, ist online.', 'Das Buch, aus dem wir lernen, ist neu.'],
      arTip: 'تجنب الترجمة الحرفية لـ "اللي" بـ "wo" أو "was" — اسأل نفسك: الجنس والعدد من الاسم السابق، والإعراب من دور الضمير جوه الجملة الجديدة.'
    },
    {
      id: 'g-b2-1', level: 'B2', title: 'Zweiteilige Konnektoren',
      summary: 'Verbinden zwei Satzteile logisch und präzise — zentral für Diskussionen und B2-Aufsätze.',
      formula: 'sowohl … als auch | nicht nur … sondern auch | weder … noch | zwar … aber | einerseits … andererseits',
      examples: ['Online-Kurse sind sowohl flexibel als auch kostengünstig.', 'Er spricht weder Spanisch noch Italienisch.', 'Zwar ist der Text lang, aber er ist sehr verständlich.'],
      arTip: 'استخدام اتنين أو تلاتة من الروابط الثنائية في امتحان الـ Schreiben والـ Sprechen بيرفع درجة الـ Kohärenz فوراً.'
    },
    {
      id: 'g-b2-2', level: 'B2', title: 'Passiv mit Modalverben',
      summary: 'Beschreibt Vorgänge und Regeln sachlich ohne Nennung des Handelnden.',
      formula: 'Subjekt + Modalverb (Präsens/Präteritum) + … + Partizip II + werden',
      examples: ['Der Antrag muss rechtzeitig eingereicht werden.', 'Dieses Problem kann leicht gelöst werden.'],
      arTip: 'خلي بالك إن الفعل في الآخر بيكون تركيبة ثابتة: Partizip II + werden (في المصدر).'
    },
    {
      id: 'g-c1-1', level: 'C1', title: 'Funktionsverbgefüge (FVG)',
      summary: 'Feste Verbindungen aus Nomen und sinnentleertem Verb prägen den gehobenen und akademischen Stil.',
      formula: 'Nomen (+ Präposition) + Funktionsverb (stellen, treffen, ziehen, nehmen)',
      examples: ['eine Entscheidung treffen (= entscheiden)', 'in Betracht ziehen (= berücksichtigen)', 'zur Verfügung stehen (= verfügbar sein)'],
      arTip: 'في C1 و TestDaF استخدام Funktionsverbgefüge بيظهر تمكنك من الأسلوب الأكاديمي والرسمي.'
    },
    {
      id: 'g-c1-2', level: 'C1', title: 'Erweiterte Partizipialattribute',
      summary: 'Verdichten Relativsätze vor dem Nomen — sehr häufig in Fachtexten und Nachrichten.',
      formula: 'Artikel + [Ergänzung + Partizip I/II] + Nomen',
      examples: ['die seit Jahren diskutierte Reform (= die Reform, die seit Jahren diskutiert wird)', 'ein schnell wachsender Markt'],
      arTip: 'للترجمة والفهم السريع: اقرأ الاسم الأول، بعدين ارجع اقرأ اللي بين أداة التعريف والاسم كأنه جملة وصفية.'
    },
    {
      id: 'g-c2-1', level: 'C2', title: 'Modalpartikeln & feine Abtönungen',
      summary: 'Partikeln wie doch, mal, ja, eben, wohl, halt und allerdings steuern Haltung, Erwartung und Tonfall.',
      formula: 'Stehen meist im Mittelfeld hinter dem Pronomen/Subjekt',
      examples: ['Das weißt du ja selbst. (bekanntes Wissen)', 'Schau dir das doch mal an! (freundliche Aufforderung)', 'Er wird wohl noch im Stau stehen. (Vermutung)'],
      arTip: 'الفرق بين متحدث C1 و C2 هو الإحساس بالـ Modalpartikeln — لأنها بتنقل نبرة المشاعر والمعنى الضمني مش بس المعلومة.'
    },
    {
      id: 'g-c2-2', level: 'C2', title: 'Subjektive Modalverben & Konjunktiv I (indirekte Rede)',
      summary: 'Präzise Wiedergabe fremder Aussagen und Abstufung der Gewissheit in Journalistik und Wissenschaft.',
      formula: 'sollen / wollen (Gerücht / Behauptung) | dürfte / müsste (Vermutung) | Konj. I: er sei / habe / komme',
      examples: ['Die Studie soll methodische Mängel aufweisen.', 'Der Sprecher betonte, die Lage habe sich stabilisiert.'],
      arTip: 'ميز بدقة بين sollen (ينقل قول الآخرين) و wollen (الشخص يدّعي عن نفسه).'
    }
  ];

  const LESSON_PLANS = [
    {
      id: 'lp-a1', level: 'A1', title: 'Sich vorstellen & erste Fragen', duration: 60, textbook: 'Menschen A1.1, Lektion 1',
      objectives: 'Begrüßungen sicher verwenden, Name/Herkunft/Wohnort/Beruf erfragen und angeben.',
      phases: [
        { time: '10 Min', phase: 'Einstieg', activity: 'Begrüßungskarten auf dem Bildschirm (Hallo / Guten Tag / Tschüss). Kurzes Modellgespräch.' },
        { time: '15 Min', phase: 'Erarbeitung', activity: 'Wortschatz & Verben: heißen, kommen, wohnen, sprechen (ich/du/Sie). Position 2 hervorheben.' },
        { time: '20 Min', phase: 'Übung', activity: 'Lückentext & Frage-Antwort-Karten (Woher kommst du? Was machst du?). Aussprache üben.' },
        { time: '10 Min', phase: 'Transfer / Sprechen', activity: 'Rollenspiel: Erstes Treffen im Online-Kurs / Café (du & Sie unterscheiden).' },
        { time: '5 Min', phase: 'Abschluss & Hausaufgabe', activity: '5 Sätze über sich selbst schreiben + Flashcards aus dem Wortschatz-Export üben.' }
      ],
      homework: 'Stelle dich in 6 kurzen Sätzen vor (Name, Land, Stadt, Sprachen, Beruf, Hobby).'
    },
    {
      id: 'lp-a2', level: 'A2', title: 'Mein letztes Wochenende (Perfekt)', duration: 60, textbook: 'Netzwerk neu A2, Lektion 1',
      objectives: 'Vergangene Erlebnisse mit haben/sein im Perfekt flüssig berichten.',
      phases: [
        { time: '8 Min', phase: 'Einstieg', activity: '3 Fotos vom Wochenende zeigen: „Was hat die Person gemacht?“ — spontane Vermutungen.' },
        { time: '15 Min', phase: 'Erarbeitung', activity: 'Wiederholung Perfekt-Klammer + trennbare Verben (eingekauft, aufgestanden) + sein-Verben.' },
        { time: '17 Min', phase: 'Übung', activity: 'Partizip-II-Sortierspiel (haben vs. sein) + kurze Sätze korrigieren.' },
        { time: '15 Min', phase: 'Sprechen', activity: 'Partner-/Lehrer-Interview: „Was hast du gestern / letztes Wochenende gemacht?“ mit Rückfragen.' },
        { time: '5 Min', phase: 'Hausaufgabe', activity: 'Kurze E-Mail (60 Wörter) an einen Freund über das Wochenende.' }
      ],
      homework: 'Schreibe eine E-Mail über deinen letzten Sonntag (mindestens 5 verschiedene Perfekt-Verben).'
    },
    {
      id: 'lp-b1', level: 'B1', title: 'Beruf, Bewerbung & Meinung äußern', duration: 90, textbook: 'Menschen B1.1, Lektion 7',
      objectives: 'Vor- und Nachteile von Homeoffice diskutieren und eine formelle E-Mail planen.',
      phases: [
        { time: '10 Min', phase: 'Einstieg', activity: 'Bildimpuls Homeoffice vs. Büro. Adjektive sammeln (flexibel, isoliert, produktiv).' },
        { time: '20 Min', phase: 'Leseverstehen', activity: 'Kurzer Erfahrungsbericht lesen, zentrale Aussagen markieren, neue Wörter klären.' },
        { time: '15 Min', phase: 'Redemittel & Grammatik', activity: 'Redemittel für Meinungen (Meiner Meinung nach …, Ein Vorteil ist, dass …) + weil/obwohl.' },
        { time: '30 Min', phase: 'Sprechen (Goethe-Format)', activity: 'Mini-Diskussion: „Sollten alle Firmen Homeoffice erlauben?“ mit Gegenargumenten.' },
        { time: '15 Min', phase: 'Schreiben & HA', activity: 'Gliederung für eine formelle Anfrage erstellen; Ausformulierung als Hausaufgabe.' }
      ],
      homework: 'Schreibe eine Meinung (80–100 Wörter) zum Thema Homeoffice für ein Online-Forum.'
    },
    {
      id: 'lp-b2', level: 'B2', title: 'Nachhaltigkeit & Konsumverhalten', duration: 90, textbook: 'Aspekte neu B2, Modul 4',
      objectives: 'Komplexe Argumente mit zweiteiligen Konnektoren verknüpfen und strukturiert präsentieren.',
      phases: [
        { time: '10 Min', phase: 'Warm-up', activity: 'Statistik/These zur Wegwerfkultur kommentieren.' },
        { time: '25 Min', phase: 'Textarbeit', activity: 'Artikel zu Fast Fashion analysieren: Kernaussagen, Autorabsicht, gehobener Wortschatz.' },
        { time: '20 Min', phase: 'Sprachbausteine', activity: 'Zweiteilige Konnektoren (zwar … aber, sowohl … als auch, einerseits … andererseits) einüben.' },
        { time: '25 Min', phase: 'Präsentation & Debatte', activity: '3-Minuten-Kurzvortrag nach telc/Goethe B2 + gezielte Nachfragen.' },
        { time: '10 Min', phase: 'Feedback & HA', activity: 'Sprachliches Feedback + Schreibaufgabe zu Vor-/Nachteilen.' }
      ],
      homework: 'Verfasse einen Forumsbeitrag (150–180 Wörter) mit mindestens 3 zweiteiligen Konnektoren.'
    },
    {
      id: 'lp-c1', level: 'C1', title: 'Digitalisierung der Hochschullehre', duration: 90, textbook: 'Aspekte neu C1 / TestDaF-Training',
      objectives: 'Wissenschaftliche Positionen zusammenfassen, Nominalisierungen und FVG sicher einsetzen.',
      phases: [
        { time: '10 Min', phase: 'Einstieg', activity: 'Kontroverse Schlagzeilen vergleichen und Hypothesen formulieren.' },
        { time: '25 Min', phase: 'Leseverstehen & Analyse', activity: 'Fachtext auf erweiterte Partizipien und Kohäsionsmittel untersuchen.' },
        { time: '20 Min', phase: 'Stil-Transformation', activity: 'Alltagssprache in Wissenschaftssprache umformen (Funktionsverbgefüge & Nominalisierung).' },
        { time: '25 Min', phase: 'Akademische Diskussion', activity: 'Pro/Contra-Panel: Präsenzlehre vs. hybrides Studium (TestDaF-Aufgabe 6/7).' },
        { time: '10 Min', phase: 'Aufgabe', activity: 'Erörterungsskizze mit Einleitung, abwägendem Hauptteil und differenziertem Fazit.' }
      ],
      homework: 'Schreibe eine wissenschaftliche Stellungnahme (250 Wörter) unter Nutzung von mindestens 4 FVG.'
    },
    {
      id: 'lp-c2', level: 'C2', title: 'Rhetorik, Ironie & Sprachkritik', duration: 90, textbook: 'Erkundungen C2 / Feuilleton',
      objectives: 'Feine Bedeutungsnuancen, Modalpartikeln und stilistische Register souverän analysieren und anwenden.',
      phases: [
        { time: '15 Min', phase: 'Textimpuls', activity: 'Kommentar aus einer überregionalen Zeitung lesen; Tonfall und implizite Wertung erfassen.' },
        { time: '25 Min', phase: 'Feinanalyse', activity: 'Konjunktiv I, subjektive Modalverben und Modalpartikeln im Kontext untersuchen.' },
        { time: '20 Min', phase: 'Umformulierung', activity: 'Denselben Sachverhalt in drei Registern formulieren (journalistisch, juristisch, umgangssprachlich).' },
        { time: '25 Min', phase: 'Debatte (GDS-Niveau)', activity: 'Freies Streitgespräch zu „Sprachwandel vs. Sprachverfall“ mit spontanen Einwänden.' },
        { time: '5 Min', phase: 'Abschluss', activity: 'Präzisionsfeedback zu Kollokationen, Rhythmus und Wortwahl.' }
      ],
      homework: 'Verfasse einen Essay (350 Wörter) aus einer klar pointierten Perspektive.'
    }
  ];

  const READINGS = [
    {
      id: 'r-a1', level: 'A1', title: 'Ein Samstag in München', type: 'Kurztext',
      text: 'Am Samstag steht Karim um neun Uhr auf. Zuerst trinkt er Kaffee und isst Brot mit Käse. Um elf Uhr trifft er seine Freundin Anna im Café. Sie sprechen zusammen Deutsch und lachen viel. Am Nachmittag kaufen sie im Supermarkt Obst und Gemüse ein. Am Abend kocht Karim Pasta. Das Essen schmeckt sehr gut.',
      questions: [
        { q: 'Wann steht Karim am Samstag auf?', a: 'Um neun Uhr.' },
        { q: 'Wen trifft er um elf Uhr?', a: 'Seine Freundin Anna im Café.' },
        { q: 'Was kauft er am Nachmittag?', a: 'Obst und Gemüse im Supermarkt.' }
      ],
      speakingPrompt: 'Erzähle: Wie sieht dein perfekter Samstag aus?'
    },
    {
      id: 'r-a2', level: 'A2', title: 'Dialog: Am Telefon einen Termin verschieben', type: 'Dialog',
      text: 'Praxis Dr. Weber, guten Tag.\n— Guten Tag, hier spricht Mona Hassan. Ich habe morgen um 10 Uhr einen Termin bei Frau Dr. Weber. Leider kann ich nicht kommen, weil mein Zug verspätet ist.\n— Kein Problem, Frau Hassan. Möchten Sie einen neuen Termin?\n— Ja, sehr gern. Geht es am Donnerstag nachmittag?\n— Am Donnerstag um 15:30 Uhr ist noch ein Termin frei.\n— Perfekt, den nehme ich. Vielen Dank!',
      questions: [
        { q: 'Warum muss Mona den Termin absagen?', a: 'Weil ihr Zug verspätet ist.' },
        { q: 'Wann ist der neue Termin?', a: 'Am Donnerstag um 15:30 Uhr.' }
      ],
      speakingPrompt: 'Spielt den Dialog nach: Verschiebe einen Zahnarzt- oder Friseurtermin.'
    },
    {
      id: 'r-b1', level: 'B1', title: 'Lernen ohne Klassenzimmer', type: 'Lesetext',
      text: 'Immer mehr Menschen entscheiden sich für Online-Unterricht. Der größte Vorteil liegt auf der Hand: Man spart Fahrtzeit und kann von jedem Ort aus lernen. Besonders Berufstätige schätzen diese Flexibilität, weil sie ihre Stunden leicht mit dem Arbeitsalltag verbinden können. Allerdings erfordert digitales Lernen auch viel Selbstdisziplin. Ohne eine feste Routine verschiebt man Aufgaben schnell auf den nächsten Tag.',
      questions: [
        { q: 'Welcher Vorteil wird für Berufstätige genannt?', a: 'Sie können die Stunden leicht mit dem Arbeitsalltag verbinden.' },
        { q: 'Welche Herausforderung nennt der Text?', a: 'Digitales Lernen erfordert viel Selbstdisziplin.' }
      ],
      speakingPrompt: 'Was bevorzugst du persönlich: Präsenzunterricht oder Online-Kurs? Begründe deine Meinung.'
    },
    {
      id: 'r-b2', level: 'B2', title: 'Die Vier-Tage-Woche: Trend oder Zukunft?', type: 'Zeitungsartikel',
      text: 'In mehreren europäischen Ländern testen Unternehmen derzeit die Vier-Tage-Woche bei vollem Lohnausgleich. Befürworter verweisen auf steigende Motivation, weniger Krankheitstage und eine ausgeglichenere Work-Life-Balance. Kritiker hingegen befürchten sinkende Produktivität in Branchen mit Kundenkontakt sowie höhere Personalkosten. Klar ist: Ein pauschales Modell passt kaum zu jeder Branche — entscheidend bleibt eine flexible Anpassung an betriebliche Abläufe.',
      questions: [
        { q: 'Welche zwei Argumente führen Befürworter an?', a: 'Steigende Motivation, weniger Krankheitstage und bessere Work-Life-Balance.' },
        { q: 'Was halten Kritiker dagegen?', a: 'Sinkende Produktivität bei Kundenkontakt und höhere Personalkosten.' }
      ],
      speakingPrompt: 'Wäre die Vier-Tage-Woche in deinem Berufsfeld realistisch? Diskutiere Vor- und Nachteile.'
    },
    {
      id: 'r-c1', level: 'C1', title: 'Mehrsprachigkeit als kognitives Kapital', type: 'Fachtext',
      text: 'Neurolinguistische Untersuchungen deuten darauf hin, dass das Erlernen mehrerer Sprachen nicht nur kommunikative Horizonte erweitert, sondern auch exekutive Funktionen des Gehirns stärkt. Personen, die regelmäßig zwischen zwei Sprachsystemen wechseln, zeigen häufig eine ausgeprägtere Aufmerksamkeitssteuerung. Gleichwohl warnen Forschende vor überzogenen Versprechungen: Entscheidend für messbare Effekte ist nicht das bloße Auswendiglernen einzelner Vokabeln, sondern die aktive, alltagsnahe Sprachpraxis.',
      questions: [
        { q: 'Worin besteht der zentrale kognitive Befund?', a: 'Ausgeprägtere Aufmerksamkeitssteuerung und Stärkung exekutiver Funktionen.' },
        { q: 'Welche Einschränkung betonen die Forschenden?', a: 'Messbare Effekte entstehen erst durch aktive Sprachpraxis, nicht durch isoliertes Vokabellernen.' }
      ],
      speakingPrompt: 'Wie erlebst du den Wechsel zwischen Muttersprache und Fremdsprache im Alltag?'
    },
    {
      id: 'r-c2', level: 'C2', title: 'Zwischen Präzision und Überregulierung', type: 'Glosse / Essay',
      text: 'Kaum ein Phänomen spaltet die sprachinteressierte Öffentlichkeit so verlässlich wie die Frage, ob Wandel zwangsläufig Verfall bedeutet. Während Puristen um vermeintlich unantastbare Stilideale fürchten, verweisen Sprachhistoriker gelassen darauf, dass jede Generation ihre eigenen Ausdrucksformen schuf und dabei ältere Konventionen verdrängte. Wer Sprache jedoch lediglich als Museum konservieren will, übersieht ihre eigentliche Stärke: lebendige Anpassungsfähigkeit bei gleichzeitiger nuancierter Klarheit.',
      questions: [
        { q: 'Welchen Gegensatz skizziert der Autor?', a: 'Sprachpuristen (Angst vor Verfall) vs. Sprachhistoriker (Wandel als Normalität).' },
        { q: 'Wie definiert der Autor die eigentliche Stärke von Sprache?', a: 'Lebendige Anpassungsfähigkeit bei gleichzeitiger nuancierter Klarheit.' }
      ],
      speakingPrompt: 'Wo verläuft für dich die Grenze zwischen berechtigtem Sprachwandel und unpräzisem Ausdruck?'
    }
  ];

  const EXERCISES = [
    {
      id: 'ex-a1-1', level: 'A1', type: 'lueckentext', title: 'Artikel & Akkusativ (A1)',
      items: [
        { sentence: 'Ich trinke jeden Morgen ___ Kaffee. (der)', answer: 'einen' },
        { sentence: 'Wir suchen ___ neue Wohnung. (die)', answer: 'eine' },
        { sentence: 'Der Lehrer öffnet ___ Buch. (das)', answer: 'das' },
        { sentence: 'Kennst du ___ Bahnhof in München? (der)', answer: 'den' }
      ]
    },
    {
      id: 'ex-a2-1', level: 'A2', type: 'lueckentext', title: 'Perfekt: haben oder sein? (A2)',
      items: [
        { sentence: 'Gestern ___ ich mit dem Bus zur Arbeit gefahren.', answer: 'bin' },
        { sentence: 'Wir ___ am Abend zusammen gekocht.', answer: 'haben' },
        { sentence: 'Wann ___ du heute Morgen aufgestanden?', answer: 'bist' },
        { sentence: 'Sie ___ ein interessantes Buch gelesen.', answer: 'hat' }
      ]
    },
    {
      id: 'ex-b1-1', level: 'B1', type: 'lueckentext', title: 'Konnektoren: weil, obwohl, deshalb (B1)',
      items: [
        { sentence: 'Er geht spazieren, ___ es leicht regnet.', answer: 'obwohl' },
        { sentence: 'Sie lernt jeden Tag, ___ sie die Prüfung bestehen möchte.', answer: 'weil' },
        { sentence: 'Ich war sehr müde, ___ bin ich früh schlafen gegangen.', answer: 'deshalb' },
        { sentence: 'Wir bleiben zu Hause, ___ der Film zu spät beginnt.', answer: 'weil' }
      ]
    },
    {
      id: 'ex-b2-1', level: 'B2', type: 'lueckentext', title: 'Zweiteilige Konnektoren (B2)',
      items: [
        { sentence: 'Das Projekt ist ___ teuer ___ zeitaufwendig.', answer: 'sowohl … als auch' },
        { sentence: '___ spricht sie fließend Deutsch, ___ fehlt ihr manchmal der Fachwortschatz.', answer: 'Zwar … aber' },
        { sentence: 'Der Kurs ist ___ für Anfänger ___ für Fortgeschrittene geeignet.', answer: 'nicht nur … sondern auch' }
      ]
    },
    {
      id: 'ex-c1-1', level: 'C1', type: 'lueckentext', title: 'Funktionsverbgefüge ergänzen (C1)',
      items: [
        { sentence: 'Der Vorstand muss heute eine wichtige Entscheidung ___.', answer: 'treffen' },
        { sentence: 'Alle Unterlagen stehen Ihnen online zur ___.', answer: 'Verfügung' },
        { sentence: 'Diese Risiken müssen wir frühzeitig in Betracht ___.', answer: 'ziehen' }
      ]
    },
    {
      id: 'ex-c2-1', level: 'C2', type: 'lueckentext', title: 'Präzise Modalpartikeln & Register (C2)',
      items: [
        { sentence: 'Die Entscheidung hatte eine weitreichende ___ (Bedeutungsumfang).', answer: 'Tragweite' },
        { sentence: 'Er wird ___ noch unterwegs sein. (Vermutung)', answer: 'wohl' },
        { sentence: 'Das war ___ zu erwarten! (bestätigende Haltung)', answer: 'ja' }
      ]
    }
  ];

  const EXAM_PROMPTS = [
    {
      id: 'ep-a1', level: 'A1', exam: 'Goethe / telc A1', words: '30–40 Wörter',
      schreiben: 'Sie möchten einen Deutschkurs besuchen. Schreiben Sie eine kurze E-Mail an die Sprachschule: Stellen Sie sich vor, fragen Sie nach dem Preis und nach dem Kurstermin.',
      sprechen: 'Sich vorstellen (Name, Alter, Land, Wohnort, Sprachen, Beruf, Hobby) + 3 Bitten mit Bildkarten formulieren.',
      criteria: ['Alle 3 Inhaltspunkte erwähnt', 'Korrekte Anrede & Grußformel', 'Verständliche einfache Sätze']
    },
    {
      id: 'ep-a2', level: 'A2', exam: 'Goethe / telc A2', words: '40–60 Wörter',
      schreiben: 'Schreiben Sie eine SMS/E-Mail an Ihre Kollegin Sara: Sie kommen 20 Minuten zu spät zum Meeting. Sagen Sie warum, schlagen Sie einen Plan vor und entschuldigen Sie sich.',
      sprechen: 'Ein gemeinsames Wochenende planen (Wann? Wohin? Was machen? Wer kauft ein?).',
      criteria: ['Zeitangaben & Begründung', 'Höflicher Ton', 'Perfekt/Modalverben korrekt']
    },
    {
      id: 'ep-b1', level: 'B1', exam: 'Goethe / telc / ÖSD B1', words: '80–100 Wörter',
      schreiben: 'Forumsbeitrag: „Brauchen Kinder ein eigenes Smartphone?“ Äußern Sie Ihre Meinung, nennen Sie ein persönliches Beispiel und erklären Sie Ihre Haltung.',
      sprechen: 'Kurzpräsentation (3 Minuten) über ein Alltagsthema (z. B. Reisen, soziale Medien) + Rückfragen beantworten.',
      criteria: ['Klare Struktur & Meinung', 'Verknüpfung (weil/obwohl/deshalb)', 'Passender Wortschatz']
    },
    {
      id: 'ep-b2', level: 'B2', exam: 'Goethe / telc B2', words: '150–180 Wörter',
      schreiben: 'Stellungnahme: „Soll der öffentliche Nahverkehr in Innenstädten kostenlos sein?“ Begründen Sie Ihren Standpunkt, gehen Sie auf Gegenargumente ein und ziehen Sie ein Fazit.',
      sprechen: 'Vortrag (4 Min) + Diskussion über Vor-/Nachteile eines kontroversen Themas mit Partner/Prüfer.',
      criteria: ['Logischer Aufbau', 'Zweiteilige Konnektoren', 'Differenzierte Argumentation']
    },
    {
      id: 'ep-c1', level: 'C1', exam: 'Goethe C1 / TestDaF', words: '230–280 Wörter',
      schreiben: 'Erörterung auf Basis einer These: „Künstliche Intelligenz ersetzt langfristig den klassischen Sprachunterricht.“ Wägen Sie Chancen und Grenzen ab und formulieren Sie ein differenziertes Fazit.',
      sprechen: 'Akademischer Kurzvortrag (5 Min) mit Grafikbeschreibung/Thesenanalyse und anschließender kritischer Diskussion.',
      criteria: ['Wissenschaftlicher Stil & FVG', 'Präzise Kohäsionsmittel', 'Hohe grammatische Korrektheit']
    },
    {
      id: 'ep-c2', level: 'C2', exam: 'Goethe-Zertifikat C2 (GDS)', words: '350+ Wörter',
      schreiben: 'Essay zu einem gesellschaftlichen Streitpunkt: „Zwischen digitaler Erreichbarkeit und dem Recht auf Langsamkeit“. Überzeugen Sie durch Struktur, Nuance und eigenständige Stimme.',
      sprechen: 'Strukturiertes Statement + spontane Kontroversdebatte auf muttersprachnahem Niveau.',
      criteria: ['Stilistische Souveränität', 'Idiomati­sche Präzision', 'Komplexe Hypotaxe ohne Fehler']
    }
  ];

  const PLACEMENT_QUESTIONS = [
    // A1
    { level: 'A1', q: 'Wie ___ Sie?', options: ['heiße', 'heißt', 'heißen', 'heiß'], answer: 2 },
    { level: 'A1', q: 'Ich trinke gern ___ Kaffee.', options: ['den', 'einen', 'ein', 'der'], answer: 1 },
    { level: 'A1', q: 'Morgen ___ ich nach Berlin.', options: ['fahre', 'fährst', 'fahren', 'fuhr'], answer: 0 },
    // A2
    { level: 'A2', q: 'Gestern ___ wir ins Kino gegangen.', options: ['haben', 'sind', 'waren', 'hatten'], answer: 1 },
    { level: 'A2', q: 'Er bleibt zu Hause, weil er krank ___.', options: ['ist', 'war', 'sei', 'wird'], answer: 0 },
    { level: 'A2', q: 'Kannst du ___ bitte helfen?', options: ['mich', 'ich', 'mir', 'mein'], answer: 2 },
    // B1
    { level: 'B1', q: '___ es stark regnete, gingen wir spazieren.', options: ['Weil', 'Deshalb', 'Obwohl', 'Denn'], answer: 2 },
    { level: 'B1', q: 'Das ist der Lehrer, ___ Kurs mir besonders gefällt.', options: ['der', 'den', 'dem', 'dessen'], answer: 3 },
    { level: 'B1', q: 'An deiner Stelle ___ ich den Vertrag genau prüfen.', options: ['werde', 'würde', 'habe', 'bin'], answer: 1 },
    // B2
    { level: 'B2', q: 'Der Antrag muss bis Freitag eingereicht ___.', options: ['wird', 'werden', 'wurde', 'worden'], answer: 1 },
    { level: 'B2', q: 'Das Buch ist ___ spannend ___ sehr lehrreich.', options: ['weder … noch', 'sowohl … als auch', 'je … desto', 'entweder … oder'], answer: 1 },
    { level: 'B2', q: 'Er verließ das Büro, ohne ein Wort ___ .', options: ['sagen', 'gesagt', 'zu sagen', 'sagend'], answer: 2 },
    // C1
    { level: 'C1', q: 'Wir sollten diese Möglichkeit ernsthaft in Betracht ___.', options: ['nehmen', 'ziehen', 'stellen', 'bringen'], answer: 1 },
    { level: 'C1', q: 'Die seit Langem ___ Reform tritt endlich in Kraft.', options: ['diskutierende', 'diskutierte', 'diskutieren', 'zu diskutieren'], answer: 1 },
    { level: 'C1', q: '___ der hohen Kosten investierte die Firma in Forschung.', options: ['Trotz', 'Wegen', 'Infolge', 'Während'], answer: 0 },
    // C2
    { level: 'C2', q: 'Der Sprecher betonte, die Lage ___ sich spürbar entspannt.', options: ['hat', 'habe', 'hätte', 'wird'], answer: 1 },
    { level: 'C2', q: 'Die ___ dieses Fehlers lässt sich noch gar nicht ermessen.', options: ['Tragweite', 'Spannkraft', 'Gefälligkeit', 'Randnote'], answer: 0 },
    { level: 'C2', q: 'Das Projekt ___ angeblich vor dem Aus stehen.', options: ['mag', 'darf', 'soll', 'muss'], answer: 2 }
  ];

  const VERBS = [
    { infinitive: 'machen', level: 'A1', type: 'regelmäßig', arabic: 'يفعل / يعمل', forms: { praesens_er: 'macht', praeteritum_er: 'machte', perfekt_er: 'hat gemacht', konjunktiv2_ich: 'würde machen' } },
    { infinitive: 'sein', level: 'A1', type: 'unregelmäßig', arabic: 'يكون', forms: { praesens_er: 'ist', praeteritum_er: 'war', perfekt_er: 'ist gewesen', konjunktiv2_ich: 'wäre' } },
    { infinitive: 'haben', level: 'A1', type: 'unregelmäßig', arabic: 'يملك / لديه', forms: { praesens_er: 'hat', praeteritum_er: 'hatte', perfekt_er: 'hat gehabt', konjunktiv2_ich: 'hätte' } },
    { infinitive: 'fahren', level: 'A1', type: 'stark', arabic: 'يسافر / يقود', forms: { praesens_er: 'fährt', praeteritum_er: 'fuhr', perfekt_er: 'ist gefahren', konjunktiv2_ich: 'führe' } },
    { infinitive: 'einkaufen', level: 'A2', type: 'trennbar', arabic: 'يتسوق', forms: { praesens_er: 'kauft ein', praeteritum_er: 'kaufte ein', perfekt_er: 'hat eingekauft', konjunktiv2_ich: 'würde einkaufen' } },
    { infinitive: 'aufstehen', level: 'A2', type: 'trennbar / stark', arabic: 'يستيقظ', forms: { praesens_er: 'steht auf', praeteritum_er: 'stand auf', perfekt_er: 'ist aufgestanden', konjunktiv2_ich: 'würde aufstehen' } },
    { infinitive: 'entscheiden', level: 'B1', type: 'stark', arabic: 'يقرر', forms: { praesens_er: 'entscheidet', praeteritum_er: 'entschied', perfekt_er: 'hat entschieden', konjunktiv2_ich: 'entschiede' } },
    { infinitive: 'vorschlagen', level: 'B1', type: 'trennbar / stark', arabic: 'يقترح', forms: { praesens_er: 'schlägt vor', praeteritum_er: 'schlug vor', perfekt_er: 'hat vorgeschlagen', konjunktiv2_ich: 'würde vorschlagen' } },
    { infinitive: 'teilnehmen', level: 'B2', type: 'trennbar / stark', arabic: 'يشارك', forms: { praesens_er: 'nimmt teil', praeteritum_er: 'nahm teil', perfekt_er: 'hat teilgenommen', konjunktiv2_ich: 'würde teilnehmen' } },
    { infinitive: 'beeinflussen', level: 'C1', type: 'untrennbar', arabic: 'يؤثر على', forms: { praesens_er: 'beeinflusst', praeteritum_er: 'beeinflusste', perfekt_er: 'hat beeinflusst', konjunktiv2_ich: 'würde beeinflussen' } },
    { infinitive: 'unterliegen', level: 'C2', type: 'stark', arabic: 'يخضع لـ', forms: { praesens_er: 'unterliegt', praeteritum_er: 'unterlag', perfekt_er: 'ist unterlegen', konjunktiv2_ich: 'unterläge' } }
  ];

  const ERROR_TAGS = [
    { id: 'verbpos', label: 'Wortstellung / Verbposition', tip: 'Prüfe, ob das konjugierte Verb im Hauptsatz an Position 2 und im Nebensatz am Ende steht.' },
    { id: 'artikel', label: 'Artikel (der/die/das)', tip: 'Lerne neue Nomen immer direkt mit Artikel und Pluralform.' },
    { id: 'kasus', label: 'Kasus (Akkusativ / Dativ)', tip: 'Markiere Verben und Präpositionen, die Akkusativ oder Dativ auslösen.' },
    { id: 'perfekt', label: 'Zeitform (Perfekt / Präteritum)', tip: 'Achte auf haben vs. sein sowie auf die richtige Partizip-II-Form.' },
    { id: 'rechtschreibung', label: 'Groß-/Kleinschreibung & Umlaute', tip: 'Nomen schreibt man im Deutschen immer groß (der Termin, die Frage).' },
    { id: 'komma', label: 'Kommasetzung', tip: 'Vor Konnektoren wie weil, dass, obwohl und wenn steht immer ein Komma.' },
    { id: 'wortschatz', label: 'Wortwahl / Ausdruck', tip: 'Versuche Wiederholungen zu vermeiden und präzisere Verben zu nutzen.' },
    { id: 'kohaerenz', label: 'Satzverknüpfung / Struktur', tip: 'Nutze Übergänge wie zuerst, außerdem, allerdings und zusammenfassend.' }
  ];

  const MARKETING_TEMPLATES = [
    {
      id: 'm-wa-inquiry', category: 'WhatsApp', lang: 'Ägyptisch-Arabisch', title: 'Antwort auf Kursanfrage',
      body: 'أهلاً بيك! شكراً لتواصلك 🌟\nأنا مدرس لغة ألمانية أونلاين لمستويات A1 لحد C2 (وكمان تحضير امتحانات Goethe / telc / TestDaF).\nممكن تقولي:\n1. مستواك الحالي إيه أو جربت تذاكر ألماني قبل كده؟\n2. هدفك إيه (شغل، دراسة، سفر، أو محادثة)؟\n3. تحب حصة فردية (1:1) ولا جروب صغير؟\n\nوبعدها أبعتلك الخطة المناسبة والتفاصيل فوراً ✨'
    },
    {
      id: 'm-wa-trial', category: 'WhatsApp', lang: 'Deutsch', title: 'Einladung zur Probestunde',
      body: 'Hallo [Name],\nvielen Dank für dein Interesse an meinem Online-Deutschkurs! Gerne lernen wir uns in einer kurzen Probestunde (30 Min.) per Google Meet kennen, bestimmen dein Niveau und planen gemeinsam deinen Weg bis zum gewünschten Ziel.\nPassen dir [Tag 1, Uhrzeit] oder [Tag 2, Uhrzeit]?\nBeste Grüße\n[Dein Name]'
    },
    {
      id: 'm-wa-reminder', category: 'WhatsApp', lang: 'Ägyptisch-Arabisch', title: 'Erinnerung an die Stunde',
      body: 'صباح الخير [الاسم] 😊\nتذكير سريع إن حصتنا النهاردة الساعة [الوقت] بتوقيت مصر على Google Meet.\nهراجع سوا واجب [الموضوع] وهنكمل [الدرس الجديد]. أشوفك على خير! 🚀'
    },
    {
      id: 'm-reel-1', category: 'Reels / TikTok', lang: 'Ägyptisch-Arabisch', title: 'Reel-Skript: der/die/das Trick',
      body: 'HOOK (0–3 Sek):\n„لسه بتتلخبط بين der و die و das؟ خُد القاعدة دي في 20 ثانية!“\n\nINHALT (3–25 Sek):\n- أي كلمة بتنتهي بـ -ung, -heit, -keit, -schaft → دايماً die (die Wohnung, die Freiheit)\n- أي كلمة بتنتهي بـ -chen, -lein, -ment → دايماً das (das Mädchen, das Dokument)\n- أي كلمة بتنتهي بـ -ling, -ig, -or → دايماً der (der Frühling, der Honig)\n\nCTA (25–30 Sek):\n„احفظ الفيديو ده وابعتلي كلمة ’ألماني‘ لو عايز ملخص PDF لكل القواعد!“'
    },
    {
      id: 'm-post-1', category: 'Instagram / Facebook', lang: 'Deutsch', title: 'Ankündigung: Neue Kursplätze',
      body: 'Du lernst Deutsch — aber beim Sprechen stockst du noch? 🎯\n\nIn meinen interaktiven Online-Kursen (A1–C2) trainieren wir genau das, was im Alltag, im Beruf und in der Goethe-/telc-Prüfung wirklich zählt:\n✅ Klare Grammatik ohne Auswendig-Stress\n✅ Viel aktive Sprechzeit in jedem Unterricht\n✅ Individuelle Hausaufgaben-Korrektur & Flashcards fürs Handy\n\n📩 Schreib mir eine kurze Nachricht für dein kostenloses Niveaugespräch!'
    }
  ];

  const DEFAULT_COURSES = [
    { id: 'c-1', name: 'Intensiv Einzelunterricht (1:1)', level: 'A1–C2', sessions: 12, pricePerSession: 450, currency: 'EGP', schedule: '3× pro Woche · 60 Min' },
    { id: 'c-2', name: 'Prüfungsvorbereitung Goethe / telc', level: 'B1–C1', sessions: 10, pricePerSession: 550, currency: 'EGP', schedule: '2× pro Woche · 90 Min' },
    { id: 'c-3', name: 'Kleingruppe Konversation (max. 4)', level: 'A2–B2', sessions: 8, pricePerSession: 280, currency: 'EGP', schedule: '2× pro Woche · 60 Min' }
  ];

  window.CURRICULUM = {
    LEVELS,
    LEVEL_META,
    VOCABULARY,
    GRAMMAR,
    LESSON_PLANS,
    READINGS,
    EXERCISES,
    EXAM_PROMPTS,
    PLACEMENT_QUESTIONS,
    VERBS,
    ERROR_TAGS,
    MARKETING_TEMPLATES,
    DEFAULT_COURSES
  };
})();
