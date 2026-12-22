"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, Send, X } from "lucide-react";
import { api } from "@/lib/api";
import { Spinner } from "./ui";

const SUGGESTIONS = ["Birthday party for 80 guests, budget 40,000 BDT", "How does payment work?", "Suggest a menu for a corporate lunch"];
const LINK = /(\[[^\]]+\]\(\/packages\/[a-f0-9]{24}\))/g;

function Rich({ text }) {
  return text.split(LINK).map((part, i) => {
    const m = part.match(/^\[([^\]]+)\]\((\/packages\/[a-f0-9]{24})\)$/);
    return m ? <Link key={i} href={m[2]} className="font-semibold text-wine-800 underline">{m[1]}</Link> : <span key={i}>{part.replace(/\*\*/g, "")}</span>;
  });
}

export default function AIChat() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([{ role: "assistant", content: "Hi, I'm CaterPro Assistant. Tell me your event type, guest count, budget and food preferences, and I'll suggest packages from our catalogue." }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const end = useRef(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, loading, open]);

  const send = async (text) => {
    const t = (text ?? input).trim();
    if (!t || loading) return;
    const next = [...msgs, { role: "user", content: t }];
    setMsgs(next); setInput(""); setLoading(true);
    try {
      const { reply } = await api("/ai/chat", { method: "POST", auth: false, body: { messages: next.slice(1).map(({ role, content }) => ({ role, content })) } });
      setMsgs([...next, { role: "assistant", content: reply }]);
    } catch (e) {
      setMsgs([...next, { role: "assistant", content: `I couldn't answer just now (${e.message}). Please try again in a moment.` }]);
    } finally { setLoading(false); }
  };

  return (
    <>
      <button onClick={() => setOpen((o) => !o)} aria-label="Open CaterPro Assistant" className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-wine-800 px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-wine-900">
        {open ? <X className="h-5 w-5" /> : <Bot className="h-5 w-5" />}<span className="hidden sm:inline">{open ? "Close" : "Ask CaterPro"}</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} aria-label="CaterPro Assistant"
            className="fixed bottom-20 right-3 z-40 flex h-[32rem] max-h-[75vh] w-[calc(100vw-1.5rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-2xl sm:right-5">
            <header className="flex items-center gap-2 bg-wine-800 px-4 py-3 text-white"><Bot className="h-5 w-5" /><div><p className="text-sm font-semibold">CaterPro Assistant</p><p className="text-xs text-white/70">Suggests packages from real platform data</p></div></header>
            <div className="flex-1 space-y-3 overflow-y-auto bg-paper-50 p-4">
              {msgs.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : ""}`}>
                  <p className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2 text-sm ${m.role === "user" ? "bg-wine-800 text-white" : "border border-ink/10 bg-white"}`}><Rich text={m.content} /></p>
                </div>
              ))}
              {loading && <div className="flex items-center gap-2 text-sm text-ink/60"><Spinner className="h-4 w-4" />Thinking…</div>}
              {msgs.length === 1 && <div className="flex flex-wrap gap-2">{SUGGESTIONS.map((s) => <button key={s} onClick={() => send(s)} className="rounded-full border border-wine-800/30 bg-white px-3 py-1.5 text-left text-xs text-wine-800 hover:bg-wine-100">{s}</button>)}</div>}
              <div ref={end} />
            </div>
            <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex gap-2 border-t border-ink/10 p-3">
              <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Describe your event…" className="input" aria-label="Message" maxLength={500} />
              <button className="btn-primary px-3" disabled={loading || !input.trim()} aria-label="Send"><Send className="h-4 w-4" /></button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}