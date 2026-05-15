import { useState } from "react";

// =============================================
// 🔑 ВАЖНО: ПОСТАВИ ТВОЯ ANTHROPIC API КЛЮЧ ТУК
// Отиди на: https://console.anthropic.com/
// Създай акаунт → API Keys → Create Key
        // Замени думите по-долу с твоя истински ключ
// =============================================
const ANTHROPIC_API_KEY = "ПОСТАВИ_ТВОЯ_API_КЛЮЧ_ТУК";
// Пример: const ANTHROPIC_API_KEY = "sk-ant-api03-xxxxxxxxxxxx";

const MOODS = [
  { emoji: "😂", label: "Смях", value: "искам да се смея, комедия" },
  { emoji: "😭", label: "Да поплача", value: "искам нещо емоционално и трогателно" },
  { emoji: "😱", label: "Адреналин", value: "екшън и напрежение" },
  { emoji: "🤔", label: "Да помисля", value: "нещо дълбоко и замислено" },
  { emoji: "😍", label: "Романтика", value: "романтична история" },
  { emoji: "👻", label: "Страх", value: "хорър и мистерия" },
  { emoji: "🚀", label: "Фантастика", value: "sci-fi и фентъзи" },
  { emoji: "😴", label: "Релакс", value: "спокоен и уютен филм" },
];

export default function App() {
  const [selectedMood, setSelectedMood] = useState(null);
  const [extraNote, setExtraNote] = useState("");
  const [recommendation, setRecommendation] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const getMovie = async () => {
    if (!selectedMood) {
      setError("Избери настроение първо!");
      return;
    }

    if (ANTHROPIC_API_KEY === "ПОСТАВИ_ТВОЯ_API_КЛЮЧ_ТУК") {
      setError("⚠️ Не си поставил API ключ! Виж коментара в App.jsx");
      return;
    }

    setLoading(true);
    setError("");
    setRecommendation("");

    const moodText = MOODS.find((m) => m.value === selectedMood)?.label;
    const extra = extraNote ? `Допълнително: ${extraNote}` : "";

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1024,
          messages: [
            {
              role: "user",
              content: `Препоръчай ми филм на български език.
              Настроение: ${selectedMood}
              ${extra}
              
              Препоръчай точно 1 филм и включи:
              🎬 Заглавие на филма (оригинално и на български ако има)
              ⭐ Оценка и жанр
              📅 Година на излизане
              🎭 Кратко описание (2-3 изречения, без спойлери)
              💡 Защо е подходящ за това настроение
              🍿 Нещо интересно за филма
              
              Бъди ентусиазиран и убедителен!`,
            },
          ],
        }),
      });

      const data = await response.json();

      if (data.error) {
        setError("Грешка от API: " + data.error.message);
      } else {
        setRecommendation(data.content[0].text);
      }
    } catch (err) {
      setError("Нещо се обърка. Провери API ключа си и интернет връзката.");
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#0d0d0d] text-white px-4 py-12">
      {/* Header */}
      <div className="max-w-2xl mx-auto text-center mb-12">
        <div className="text-7xl mb-4">🎬</div>
        <h1 className="text-6xl text-red-500 mb-3 tracking-wider" style={{ fontFamily: 'Bebas Neue, cursive' }}>
          AI Препоръчвач на Филми
        </h1>
        <p className="text-gray-400 text-lg font-light">
          Кажи ми как се чувстваш — ще намеря перфектния филм за тебе!
        </p>
      </div>

      {/* Mood Selection */}
      <div className="max-w-2xl mx-auto bg-[#1a1a1a] border border-gray-800 rounded-2xl p-8 shadow-2xl mb-6">
        <label className="block text-red-400 font-bold mb-4 text-sm uppercase tracking-widest">
          Как се чувстваш сега?
        </label>

        <div className="grid grid-cols-4 gap-3 mb-6">
          {MOODS.map((mood) => (
            <button
              key={mood.value}
              onClick={() => setSelectedMood(mood.value)}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl border transition-all duration-200 ${
                selectedMood === mood.value
                  ? "bg-red-600 border-red-500 scale-105"
                  : "bg-[#0d0d0d] border-gray-700 hover:border-red-700"
              }`}
            >
              <span className="text-3xl">{mood.emoji}</span>
              <span className="text-xs font-semibold text-gray-300">{mood.label}</span>
            </button>
          ))}
        </div>

        {/* Extra note */}
        <div className="mb-6">
          <label className="block text-gray-400 font-bold mb-2 text-sm uppercase tracking-widest">
            Нещо конкретно? (незадължително)
          </label>
          <input
            type="text"
            className="w-full bg-[#0d0d0d] border border-gray-700 rounded-xl p-4 text-white placeholder-gray-700 focus:outline-none focus:border-red-500 transition-colors"
            placeholder="Пример: искам нещо с Том Хенкс, или без насилие..."
            value={extraNote}
            onChange={(e) => setExtraNote(e.target.value)}
          />
        </div>

        <button
          onClick={getMovie}
          disabled={loading}
          className="w-full bg-red-600 hover:bg-red-500 disabled:bg-gray-800 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl transition-all duration-200 text-lg tracking-wide"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-3">
              <span className="inline-block w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              Търся перфектния филм...
            </span>
          ) : (
            "🎥 Препоръчай филм!"
          )}
        </button>

        {error && (
          <div className="mt-4 bg-red-900/40 border border-red-700 rounded-xl p-4 text-red-300 text-sm">
            {error}
          </div>
        )}
      </div>

      {/* Movie Result */}
      {recommendation && (
        <div className="max-w-2xl mx-auto bg-[#1a1a1a] border border-red-800 rounded-2xl p-8 shadow-2xl fade-in">
          <div className="flex items-center gap-3 mb-5">
            <span className="text-3xl">🍿</span>
            <h2 className="text-2xl font-black text-red-400">
              Твоята препоръка
            </h2>
          </div>
          <div className="text-gray-100 leading-relaxed whitespace-pre-wrap text-base">
            {recommendation}
          </div>

          <button
            onClick={() => { setRecommendation(""); setSelectedMood(null); }}
            className="mt-6 text-sm text-gray-500 hover:text-red-400 transition-colors underline"
          >
            → Искам друга препоръка
          </button>
        </div>
      )}

      {/* Footer */}
      <div className="text-center mt-12 text-gray-800 text-sm">
        Powered by Claude AI · Anthropic
      </div>
    </div>
  );
}
