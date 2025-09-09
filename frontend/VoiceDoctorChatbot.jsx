import React, { useEffect, useRef, useState } from "react";
import { Mic, MicOff, Stethoscope, Activity, Send, Volume2, VolumeX, WandSparkles, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

const BOT_NAME = "HealthGuide";

const RED_FLAG_PATTERNS = [
  /(chest\s*pain|pressure)/i,
  /(short(ness)?\s*of\s*breath|difficulty\s*breathing)/i,
  /(severe\s*bleeding|bleeding\s*a\s*lot)/i,
  /(fainted|unconscious)/i,
  /(stroke|face\s*droop|arm\s*weak|speech\s*slur)/i,
  /(suicidal|self\s*h(a|u)rm)/i,
  /(allergic\s*reaction|anaphylaxis)/i,
  /(vision\s*loss\s*sudden)/i,
];

const QUICK_SUGGESTIONS = [
  "I have a fever and cough",
  "I feel dizzy and nauseous",
  "I have stomach pain since morning",
  "What should I do for a headache?",
  "Can I take paracetamol for fever?",
];

function detectRedFlag(text) {
  return RED_FLAG_PATTERNS.some((rx) => rx.test(text));
}

function basicTriage(text) {
  const t = text.toLowerCase();
  if (/(fever|temperature)/.test(t) && /(cough|cold|breath)/.test(t)) {
    return {
      risk: "medium",
      advice: [
        "Monitor temperature every 4–6 hours.",
        "Stay hydrated; warm fluids can help.",
        "Consider paracetamol (if not allergic) as per local dosage guidance.",
        "If symptoms worsen (e.g., breathlessness), seek in-person care.",
      ],
    };
  }
  if (/(headache|migraine)/.test(t)) {
    return {
      risk: "low",
      advice: [
        "Rest in a quiet, dark room and hydrate.",
        "Over-the-counter analgesics may help if suitable for you.",
        "Track triggers (sleep, dehydration, stress).",
        "See a clinician if headaches are sudden/severe, or neurological symptoms appear.",
      ],
    };
  }
  if (/(stomach|abdominal)\s*(pain|ache)/.test(t)) {
    return {
      risk: "variable",
      advice: [
        "Note pain location, timing, and relation to meals.",
        "Avoid heavy meals; sip clear fluids.",
        "Seek urgent care for severe pain, fever, vomiting blood, or persistent symptoms.",
      ],
    };
  }
  return {
    risk: "unknown",
    advice: [
      "I need a few more details: duration, severity (1–10), other symptoms, and any medicines taken.",
    ],
  };
}

function useSpeech() {
  const [recognizing, setRecognizing] = useState(false);
  const [supported, setSupported] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    const SR = window.webkitSpeechRecognition || window.SpeechRecognition;
    if (SR) {
      setSupported(true);
      const rec = new SR();
      rec.lang = "en-IN";
      rec.continuous = false;
      rec.interimResults = false;
      recognitionRef.current = rec;
    }
  }, []);

  function start(onResult, onEnd) {
    if (!supported || !recognitionRef.current) return;
    const rec = recognitionRef.current;
    rec.onresult = (e) => {
      const text = Array.from(e.results).map((r) => r[0].transcript).join(" ");
      onResult(text);
    };
    rec.onend = () => {
      setRecognizing(false);
      onEnd && onEnd();
    };
    rec.onerror = () => {
      setRecognizing(false);
      onEnd && onEnd();
    };
    setRecognizing(true);
    rec.start();
  }

  function stop() {
    if (recognitionRef.current && recognizing) {
      try { recognitionRef.current.stop(); } catch {}
      setRecognizing(false);
    }
  }

  return { recognizing, supported, start, stop };
}

function speak(text) {
  try {
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "en-IN";
    utter.rate = 1;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
  } catch {}
}

export default function VoiceDoctorChatbot() {
  const { recognizing, supported, start, stop } = useSpeech();
  const [ttsOn, setTtsOn] = useState(true);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState([
    { role: "system", text: `${BOT_NAME} can provide general health information. It is not a substitute for professional medical advice or emergency services.` },
    { role: "bot", text: `Hi, I'm ${BOT_NAME}. Tell me your main symptom and how long you've had it. You can tap the mic and speak.` },
  ]);

  useEffect(() => {
    const el = document.getElementById("chat-scroll-anchor");
    el?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  function push(role, text) {
    setMessages((m) => [...m, { role, text }]);
    if (role === "bot" && ttsOn) speak(text);
  }

  async function handleUserSubmit(text) {
    const trimmed = text.trim();
    if (!trimmed) return;
    setInput("");
    push("user", trimmed);

    if (detectRedFlag(trimmed)) {
      const alert = "This sounds potentially serious. If you are experiencing severe or worsening symptoms, please seek emergency medical care immediately or call your local emergency number.";
      push("bot", alert);
      return;
    }

    setBusy(true);
    try {
      const triage = basicTriage(trimmed);
      push(
        "bot",
        `Based on what you said, your risk appears ${triage.risk}. ${triage.advice[0]}`
      );

      push(
        "bot",
        "Could you share these details: duration, severity (1–10), other symptoms, any chronic conditions, and medicines taken?"
      );

    } catch (e) {
      push("bot", "Sorry, I hit a snag processing that. Try again.");
    } finally {
      setBusy(false);
    }
  }

  function handleMicToggle() {
    if (!supported) return;
    if (recognizing) {
      stop();
    } else {
      start((text) => handleUserSubmit(text));
    }
  }

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-slate-50 to-white">
      <header className="sticky top-0 z-40 backdrop-blur bg-white/60 border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-2xl bg-emerald-100">
              <Stethoscope className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-semibold">{BOT_NAME} – Voice Doctor Chat</h1>
              <p className="text-xs text-slate-500">Informational aid only · Not a substitute for clinical care</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setTtsOn((v) => !v)}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-2xl border border-slate-200 shadow-sm hover:shadow transition"
              aria-label="Toggle voice output"
            >
              {ttsOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span className="text-sm">{ttsOn ? "Voice On" : "Voice Off"}</span>
            </button>
            <button
              className={`inline-flex items-center gap-2 px-3 py-2 rounded-2xl border shadow-sm transition ${supported ? "border-emerald-200" : "border-slate-200 opacity-60 cursor-not-allowed"}`}
              onClick={handleMicToggle}
              disabled={!supported}
              aria-label="Toggle microphone"
            >
              {recognizing ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              <span className="text-sm">{recognizing ? "Stop" : "Speak"}</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 mt-4">
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 flex items-start gap-2">
          <Activity className="w-4 h-4 mt-0.5" />
          <p>
            This chatbot provides general health information and triage suggestions. It does <b>not</b> diagnose, treat, or prescribe.
            For emergencies, call your local emergency number or visit the nearest hospital.
          </p>
        </div>
      </div>

      <main className="max-w-5xl mx-auto px-4 py-6 grid gap-6">
        <div className="grid lg:grid-cols-3 gap-6">
          <section className="lg:col-span-2">
            <div className="rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="h-[62vh] overflow-y-auto p-4 space-y-3" id="chat-box">
                {messages.map((m, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18 }}
                    className={`max-w-[92%] ${m.role === "user" ? "ml-auto" : "mr-auto"}`}
                  >
                    <div
                      className={`px-4 py-3 rounded-2xl shadow-sm border ${
                        m.role === "user"
                          ? "bg-emerald-600 text-white border-emerald-700"
                          : m.role === "bot"
                          ? "bg-slate-50 border-slate-200"
                          : "bg-sky-50 border-sky-200"
                      }`}
                    >
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{m.text}</p>
                    </div>
                  </motion.div>
                ))}
                <div id="chat-scroll-anchor" />
              </div>

              <div className="border-t border-slate-200 p-3 bg-white">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleUserSubmit(input);
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    className="flex-1 rounded-2xl border border-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300"
                    placeholder="Describe your symptom (e.g., 'I have fever and sore throat since 2 days')"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-emerald-600 text-white shadow hover:bg-emerald-700 disabled:opacity-50"
                    disabled={busy || !input.trim()}
                    aria-label="Send message"
                  >
                    {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    <span className="text-sm">Send</span>
                  </button>
                </form>
              </div>
            </div>
          </section>

          <aside className="space-y-4">
            <div className="rounded-3xl border border-slate-200 bg-white shadow-sm p-4">
              <h3 className="font-semibold mb-2 flex items-center gap-2">
                <WandSparkles className="w-4 h-4" /> Quick prompts
              </h3>
              <div className="flex flex-wrap gap-2">
                {QUICK_SUGGESTIONS.map((q) => (
                  <button
                    key={q}
                    className="text-sm px-3 py-2 rounded-full border border-slate-200 hover:bg-slate-50"
                    onClick={() => handleUserSubmit(q)}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white shadow-sm p-4 space-y-2">
              <h3 className="font-semibold">What this bot can do</h3>
              <ul className="text-sm list-disc pl-5 text-slate-600 space-y-1">
                <li>Listen to your symptoms and summarize key details.</li>
                <li>Flag emergencies and suggest seeking urgent care when needed.</li>
                <li>Give general self-care guidance for common issues.</li>
                <li>Prepare a summary you can share with a clinician.</li>
              </ul>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white shadow-sm p-4 space-y-2">
              <h3 className="font-semibold">Next steps to make this production-ready</h3>
              <ol className="text-sm list-decimal pl-5 text-slate-600 space-y-1">
                <li>Replace basicTriage with a vetted symptom checker API or your clinical protocol.</li>
                <li>Pipe conversations to an LLM endpoint (with safety guardrails and prompt templates).</li>
                <li>Store consented chats in a secure backend; avoid collecting unnecessary PII.</li>
                <li>Internationalize language models and voice (hi-IN, en-IN, etc.).</li>
                <li>Add appointment booking or handoff to a human doctor.</li>
              </ol>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white shadow-sm p-4 space-y-2">
              <h3 className="font-semibold">Privacy & Safety</h3>
              <ul className="text-sm list-disc pl-5 text-slate-600 space-y-1">
                <li>Show clear consent and disclaimers; log only what you must.</li>
                <li>Encrypt data in transit and at rest; restrict access.</li>
                <li>Provide emergency guidance; avoid definitive diagnoses.</li>
                <li>Allow users to delete their conversation.</li>
              </ul>
            </div>
          </aside>
        </div>
      </main>

      <footer className="max-w-5xl mx-auto px-4 pb-10 text-xs text-slate-500">
        © {new Date().getFullYear()} {BOT_NAME}. Educational use only.
      </footer>
    </div>
  );
}
