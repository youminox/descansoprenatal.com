"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { CHAT_ENDPOINT, OPEN_CHAT_EVENT } from "@/lib/chat-constants";

interface ChatArticleCard {
  slug: string;
  title: string;
  category: string;
  categoryName: string;
  url: string;
  readTime?: string;
}

interface ChatMsg {
  role: "user" | "assistant";
  content: string;
  articles?: ChatArticleCard[];
  options?: string[];
}

const DEFAULT_WELCOME =
  "¡Hola! Soy la asistente de Descanso Prenatal. Puedo orientarte sobre sueño en el embarazo, almohadas, lactancia, licencias de maternidad y cuidados del bebé. ¿En qué te ayudo?";

const INITIAL_SUGGESTIONS = [
  "¿Qué almohada conviene en el tercer trimestre?",
  "¿Cuántos días dura el descanso prenatal en Perú?",
  "¿Cómo dormir del lado izquierdo sin dolor de cadera?",
];

function getOrCreateVisitorId(): string {
  try {
    const existing = localStorage.getItem("dp_chat_visitor_v1");
    if (existing) return existing;
    const next = `dp_${Math.random().toString(36).slice(2)}_${Date.now().toString(36)}`;
    localStorage.setItem("dp_chat_visitor_v1", next);
    return next;
  } catch {
    return `dp_anon_${Date.now()}`;
  }
}

export default function DescansoChatWidget() {
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMsg[]>([
    { role: "assistant", content: DEFAULT_WELCOME, options: INITIAL_SUGGESTIONS },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const loadConfig = useCallback(() => {
    if (ready) return;
    setReady(true);
    try {
      const savedSess = localStorage.getItem("dp_chat_session_v1");
      if (savedSess) setSessionId(savedSess);
      const savedMsgs = localStorage.getItem("dp_chat_messages_v1");
      if (savedMsgs) {
        const parsed = JSON.parse(savedMsgs) as ChatMsg[];
        if (Array.isArray(parsed) && parsed.length > 0) setMessages(parsed);
      }
    } catch {}

    fetch(CHAT_ENDPOINT, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((cfg) => {
        if (!cfg) return;
        if (cfg.is_enabled === false) setEnabled(false);
        if (cfg.welcome_message) {
          setMessages((prev) =>
            prev.length === 1 && prev[0].role === "assistant"
              ? [{ ...prev[0], content: cfg.welcome_message }]
              : prev
          );
        }
      })
      .catch(() => {});
  }, [ready]);

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || loading) return;
      loadConfig();

      const nextMessages: ChatMsg[] = [...messages, { role: "user", content: trimmed }];
      setMessages(nextMessages);
      setInput("");
      setLoading(true);

      try {
        const visitorId = getOrCreateVisitorId();
        const res = await fetch(CHAT_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: trimmed,
            session_id: sessionId,
            visitor_id: visitorId,
            page_url: typeof window !== "undefined" ? window.location.href : "https://descansoprenatal.com/",
          }),
        });
        const data = await res.json();
        if (data.session_id) {
          setSessionId(data.session_id);
          try {
            localStorage.setItem("dp_chat_session_v1", data.session_id);
          } catch {}
        }
        const assistantMsg: ChatMsg = {
          role: "assistant",
          content:
            data.reply ||
            "En este momento no pude procesar tu consulta. Puedes explorar nuestras guías desde el menú principal.",
          articles: Array.isArray(data.recommended_articles) ? data.recommended_articles : [],
          options: Array.isArray(data.suggested_options) ? data.suggested_options : [],
        };
        const updated = [...nextMessages, assistantMsg];
        setMessages(updated);
        try {
          localStorage.setItem("dp_chat_messages_v1", JSON.stringify(updated.slice(-24)));
        } catch {}
      } catch {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content:
              "Ocurrió un inconveniente momentáneo de conexión. Intenta nuevamente en unos segundos.",
          },
        ]);
      } finally {
        setLoading(false);
      }
    },
    [loading, loadConfig, messages, sessionId]
  );

  // Lazy-initialize after idle, or immediately on openChat() event
  useEffect(() => {
    const onOpenEvent = (e: Event) => {
      const detail = (e as CustomEvent<{ prompt?: string }>).detail;
      loadConfig();
      setOpen(true);
      if (detail?.prompt) {
        setTimeout(() => {
          sendMessage(detail.prompt || "");
        }, 120);
      }
    };
    window.addEventListener(OPEN_CHAT_EVENT, onOpenEvent);
    return () => window.removeEventListener(OPEN_CHAT_EVENT, onOpenEvent);
  }, [loadConfig, sendMessage]);

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open, loading]);

  const trackArticleClick = (art: ChatArticleCard) => {
    try {
      fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "track_click",
          session_id: sessionId,
          visitor_id: getOrCreateVisitorId(),
          article_slug: art.slug,
          article_title: art.title,
          category: art.category,
          target_url: art.url,
          page_url: window.location.href,
        }),
      }).catch(() => {});
    } catch {}
  };

  if (!enabled) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open && (
        <div
          role="dialog"
          aria-label="Asistente IA de Descanso Prenatal"
          className="mb-3 w-[calc(100vw-2.5rem)] sm:w-[390px] max-h-[75vh] flex flex-col rounded-3xl border border-[#eadfd6] bg-white shadow-2xl overflow-hidden"
        >
          <div className="bg-gradient-to-r from-[#2b2a33] to-[#4a3742] text-white px-5 py-4 flex items-center justify-between">
            <div>
              <p className="font-bold text-sm m-0" style={{ fontFamily: "var(--display)" }}>
                Asistente Descanso Prenatal
              </p>
              <p className="text-[11px] text-[#e7d6d8] m-0">
                Guías en español · Orientación informativa
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Cerrar chat"
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#fbf5ee]/60">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line ${
                    m.role === "user"
                      ? "bg-[#b8646a] text-white rounded-br-sm"
                      : "bg-white border border-[#eadfd6] text-[#2b2a33] rounded-bl-sm"
                  }`}
                >
                  {m.content}
                </div>

                {m.articles && m.articles.length > 0 && (
                  <div className="mt-2 w-full max-w-[92%] space-y-1.5">
                    {m.articles.map((art) => {
                      const localHref = art.url.replace("https://descansoprenatal.com", "") || "/";
                      return (
                        <Link
                          key={art.url}
                          href={localHref}
                          onClick={() => {
                            trackArticleClick(art);
                            setOpen(false);
                          }}
                          className="block rounded-xl border border-[#eadfd6] bg-white px-3 py-2 hover:border-[#d98c8c] no-underline"
                        >
                          <span className="block text-xs font-semibold text-[#2b2a33] leading-snug">
                            {art.title}
                          </span>
                          <span className="text-[11px] text-[#b8646a]">Leer guía →</span>
                        </Link>
                      );
                    })}
                  </div>
                )}

                {m.role === "assistant" && idx === messages.length - 1 && m.options && m.options.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {m.options.slice(0, 3).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => sendMessage(opt)}
                        className="text-left text-xs px-3 py-1.5 rounded-full bg-[#f7e6e4] text-[#8d4349] hover:bg-[#d98c8c] hover:text-white transition-colors cursor-pointer"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="text-xs text-[#6b6772] px-2">Escribiendo respuesta…</div>
            )}
            <div ref={bottomRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-3 bg-white border-t border-[#eadfd6] flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escribe tu duda sobre embarazo o descanso..."
              aria-label="Escribe tu consulta"
              className="flex-1 text-sm bg-[#fbf5ee] border border-[#eadfd6] rounded-full px-3.5 py-2 focus:outline-none focus:border-[#d98c8c]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="w-9 h-9 rounded-full bg-[#b8646a] text-white flex items-center justify-center disabled:opacity-50 cursor-pointer shrink-0"
              aria-label="Enviar mensaje"
            >
              →
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          loadConfig();
          setOpen((v) => !v);
        }}
        aria-label={open ? "Minimizar asistente" : "Abrir asistente IA"}
        className="h-13 px-4 rounded-full bg-[#2b2a33] text-white shadow-xl hover:bg-[#b8646a] transition-colors flex items-center gap-2 font-semibold text-sm cursor-pointer"
      >
        <span aria-hidden="true">💬</span>
        <span className="hidden sm:inline">{open ? "Cerrar" : "Asistente IA"}</span>
      </button>
    </div>
  );
}
