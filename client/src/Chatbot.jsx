import { useEffect, useRef, useState } from "react";

const examples = [
  "Which documents do I need for an income certificate?",
  "PAN card के लिए क्या चाहिए?",
  "What does EWS certificate mean?",
];

function Chatbot() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState([
    { from: "bot", text: "Namaste! Ask me about services and documents, in Hindi or English." },
  ]);
  const end = useRef(null);

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  function add(from, message) {
    setMessages((list) => [...list, { from, text: message }]);
  }

  function ask(question) {
    const value = question.trim();
    if (!value || busy) return;
    add("user", value);
    setText("");
    setBusy(true);
    fetch("http://localhost:5000/api/assistant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: value }),
    })
      .then((res) => res.json())
      .then((data) => add("bot", data.answer || data.error))
      .catch(() => add("bot", "Server not reachable"))
      .finally(() => setBusy(false));
  }

  return (
    <div className="fixed right-4 bottom-20 z-50 flex flex-col items-end gap-3 text-[#252442] lg:bottom-6">
      {open && (
        <div className="flex h-[min(30rem,70vh)] w-[min(22rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          <div className="bg-[#383477] px-4 py-3 text-white">
            <p className="font-bold">Seva Assistant</p>
            <p className="text-xs text-indigo-200">AI can make mistakes. Don’t share Aadhaar or PAN numbers.</p>
          </div>

          <div className="flex-1 space-y-2 overflow-y-auto bg-[#F7F7F4] p-3 text-sm" aria-live="polite">
            {messages.map((m, i) => (
              <p key={i} className={`w-fit max-w-[85%] rounded-2xl px-3 py-2 whitespace-pre-wrap ${m.from === "user" ? "ml-auto bg-[#383477] text-white" : "bg-white shadow-sm"}`}>
                {m.text}
              </p>
            ))}
            {messages.length === 1 &&
              examples.map((q) => (
                <button key={q} onClick={() => ask(q)} className="block rounded-xl border border-slate-200 bg-white px-3 py-2 text-left hover:border-[#383477]">
                  {q}
                </button>
              ))}
            {busy && <p className="text-[#77788A]">Typing…</p>}
            <div ref={end} />
          </div>

          <form onSubmit={(e) => { e.preventDefault(); ask(text); }} className="flex gap-2 border-t border-slate-200 p-2">
            <input value={text} onChange={(e) => setText(e.target.value)} maxLength={300} placeholder="Type your question" aria-label="Type your question" className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#383477] focus:outline-none" />
            <button disabled={busy || !text.trim()} className="rounded-xl bg-[#383477] px-4 text-sm font-semibold text-white disabled:opacity-40">Send</button>
          </form>
        </div>
      )}

      <button onClick={() => setOpen(!open)} aria-expanded={open} className="rounded-full bg-[#383477] px-5 py-3 font-semibold text-white shadow-xl hover:bg-[#514A9B]">
        {open ? "✕ Close" : "💬 Ask Seva"}
      </button>
    </div>
  );
}

export default Chatbot;