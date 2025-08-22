import { useState } from 'react';

interface TranslationItem {
  key: string;
  translations: Record<string, string>;
}

interface Language {
  code: string;
  name: string;
}

interface Pack {
  languages: Language[];
  items: TranslationItem[];
}

interface Question {
  prompt: string;
  correct: string;
}

export default function BebbalApp() {
  const demoPack: Pack = {
    languages: [
      { code: "en", name: "English" },
      { code: "es", name: "Spanish" },
      { code: "fr", name: "French" },
    ],
    items: [
      { key: "hello", translations: { en: "hello", es: "hola", fr: "bonjour" } },
      { key: "thanks", translations: { en: "thanks", es: "gracias", fr: "merci" } },
      { key: "bye", translations: { en: "bye", es: "adiós", fr: "au revoir" } },
      { key: "water", translations: { en: "water", es: "agua", fr: "eau" } },
    ],
  };

  const [packs, setPacks] = useState<Pack[]>([demoPack]);
  const [excluded, setExcluded] = useState<string[]>([]);
  const [fromLang, setFromLang] = useState<string>(demoPack.languages[0].code);
  const [toLang, setToLang] = useState<string>(demoPack.languages[1].code);
  const [question, setQuestion] = useState<Question | null>(null);
  const [options, setOptions] = useState<string[]>([]);
  const [score, setScore] = useState<number>(0);
  const [feedback, setFeedback] = useState<string>("");
  const [showSettings, setShowSettings] = useState<boolean>(false);

  function pickQuestion() {
    if (!packs.length) return;
    const items = packs.flatMap(p => p.items);
    const filteredItems = items.filter(it => it.translations[fromLang] && it.translations[toLang]);
    if (!filteredItems.length) return;

    const item = filteredItems[Math.floor(Math.random() * filteredItems.length)];
    const prompt = item.translations[fromLang];
    const correct = item.translations[toLang];

    const distractors: string[] = [];
    while (distractors.length < 3 && filteredItems.length > 3) {
      const rand = filteredItems[Math.floor(Math.random() * filteredItems.length)];
      const candidate = rand.translations[toLang];
      if (candidate && candidate !== correct && !distractors.includes(candidate)) {
        distractors.push(candidate);
      }
    }

    const opts = [...distractors, correct].sort(() => Math.random() - 0.5);
    setQuestion({ prompt, correct });
    setOptions(opts);
    setFeedback("");
  }

  function checkAnswer(ans: string) {
    if (!question) return;
    if (ans === question.correct) {
      setScore(prev => prev + 1);
      setFeedback("✅ Correct!");
    } else {
      setFeedback(`❌ Wrong! Correct: ${question.correct}`);
    }
    setTimeout(() => {
      setFeedback("");
      pickQuestion();
    }, 1200);
  }

  function handleFileDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    if (!e.dataTransfer.files.length) return;
    const file = e.dataTransfer.files[0];
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed: Pack = JSON.parse(reader.result as string);
        setPacks(prev => [...prev, parsed]);
        alert("✅ New pack loaded!");
      } catch (err) {
        alert("❌ Failed to parse pack JSON");
      }
    };
    reader.readAsText(file);
  }

  return (
    <div
      className="p-4 max-w-xl mx-auto space-y-4 border-2 border-dashed"
      onDrop={handleFileDrop}
      onDragOver={e => e.preventDefault()}
    >
      <h1 className="text-2xl font-bold">🌍 Bebbal Language Game</h1>
      <p className="text-sm text-gray-500">Built-in demo pack loaded. You can also drag & drop a Bebbal JSON pack file to add more.</p>

      <button
        className="px-3 py-1 bg-gray-300 rounded"
        onClick={() => setShowSettings(!showSettings)}
      >
        {showSettings ? "Close Settings" : "Settings"}
      </button>

      {showSettings && (
        <div className="p-3 border rounded bg-gray-50 space-y-2">
          <h2 className="font-semibold">Settings</h2>
          <div>
            <label className="block mb-1">Excluded Languages (comma-separated codes):</label>
            <input
              type="text"
              className="w-full border px-2 py-1 rounded"
              value={excluded.join(",")}
              onChange={e => setExcluded(e.target.value.split(",").map(s => s.trim()))}
              placeholder="e.g. en,es,fr"
            />
          </div>
        </div>
      )}

      {packs.length > 0 && (
        <>
          <div className="flex gap-2">
            <select value={fromLang} onChange={e => setFromLang(e.target.value)}>
              {packs.flatMap(p => p.languages).filter(l => !excluded.includes(l.code)).map(l => (
                <option key={l.code} value={l.code}>{l.name}</option>
              ))}
            </select>
            <span>→</span>
            <select value={toLang} onChange={e => setToLang(e.target.value)}>
              {packs.flatMap(p => p.languages).filter(l => !excluded.includes(l.code) && l.code !== fromLang).map(l => (
                <option key={l.code} value={l.code}>{l.name}</option>
              ))}
            </select>
          </div>

          <button className="px-4 py-2 bg-blue-500 text-white rounded" onClick={pickQuestion}>Start / Next</button>

          {question && (
            <div className="space-y-2">
              <div className="text-xl">Translate: <b>{question.prompt}</b></div>
              <div className="grid grid-cols-2 gap-2">
                {options.map(opt => (
                  <button key={opt} className="px-4 py-2 bg-gray-200 rounded" onClick={() => checkAnswer(opt)}>
                    {opt}
                  </button>
                ))}
              </div>
              {feedback && <div className="mt-2 font-semibold">{feedback}</div>}
            </div>
          )}

          <div className="pt-4 border-t">Score: {score}</div>
        </>
      )}
    </div>
  );
}
