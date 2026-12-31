"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { detectUserAmazonRegion, type AmazonStoreRegion } from "@/lib/amazon";
import { formatAmazonFetchedAt } from "@/lib/amazon-creators-client";
import { CHAT_ENDPOINT, OPEN_CHAT_EVENT } from "@/lib/chat-constants";

interface ChatArticleCard {
  slug: string;
  title: string;
  category: string;
  categoryName: string;
  url: string;
  readTime?: string;
}

interface ChatProductCard {
  id?: string;
  asin?: string | null;
  badge?: string;
  title: string;
  subtitle?: string;
  url: string;
  image_url?: string | null;
  price_display?: string | null;
  list_price_display?: string | null;
  savings_percentage?: number | null;
  in_stock?: boolean;
  is_out_of_stock?: boolean;
  live?: boolean;
  region?: AmazonStoreRegion;
  cta_label?: string;
  fetched_at?: string | null;
}

interface ChatMsg {
  role: "user" | "assistant";
  content: string;
  articles?: ChatArticleCard[];
  products?: ChatProductCard[];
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
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMsg[]>([
    { role: "assistant", content: DEFAULT_WELCOME, options: INITIAL_SUGGESTIONS },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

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
        const activeRegion = detectUserAmazonRegion() || region;
        const res = await fetch(CHAT_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: trimmed,
            session_id: sessionId,
            visitor_id: visitorId,
            region: activeRegion,
            page_url:
              typeof window !== "undefined"
                ? window.location.href
                : "https://descansoprenatal.com/",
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
          products: Array.isArray(data.recommended_products) ? data.recommended_products : [],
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
    [loading, loadConfig, messages, sessionId, region]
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

  const trackProductClick = (prod: ChatProductCard) => {
    try {
      fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "track_click",
          session_id: sessionId,
          visitor_id: getOrCreateVisitorId(),
          article_slug: prod.asin || prod.id || "amazon-product",
          article_title: prod.title,
          category: "amazon-chat-card",
          target_url: prod.url,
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
          className="mb-3 w-[calc(100vw-2.5rem)] sm:w-[400px] max-h-[78vh] flex flex-col rounded-3xl border border-[#eadfd6] bg-white shadow-2xl overflow-hidden"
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
            {messages.map((m, idx) => {
              const liveFetched = m.products?.find(
                (p) => p.region === "ES" && p.live === true && p.fetched_at
              )?.fetched_at;
              const liveFetchedFormatted = formatAmazonFetchedAt(liveFetched);

              return (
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

                  {/* Visual Recommended Product Cards (Amazon) */}
                  {m.products && m.products.length > 0 && (
                    <div className="mt-2 w-full max-w-[94%] space-y-2">
                      {m.products.slice(0, 3).map((prod, pIdx) => {
                        const showLivePrice =
                          prod.region === "ES" &&
                          prod.live === true &&
                          Boolean(prod.price_display) &&
                          !prod.is_out_of_stock;
                        const showOutOfStock =
                          prod.region === "ES" &&
                          prod.live === true &&
                          prod.is_out_of_stock === true;
                        const imgUrl =
                          prod.image_url && !brokenImages[prod.image_url]
                            ? prod.image_url
                            : null;

                        return (
                          <div
                            key={`${prod.asin || prod.id || prod.title}-${pIdx}`}
                            className="rounded-2xl border border-[#eadfd6] bg-white p-2.5 shadow-xs"
                          >
                            <div className="flex items-start gap-2.5">
                              {imgUrl && (
                                <div className="w-14 h-14 rounded-xl bg-white border border-[#eadfd6] p-1 flex items-center justify-center shrink-0">
                                  <img
                                    src={imgUrl}
                                    alt={prod.title}
                                    loading="lazy"
                                    onError={() =>
                                      setBrokenImages((prev) => ({
                                        ...prev,
                                        [imgUrl]: true,
                                      }))
                                    }
                                    className="max-h-full max-w-full object-contain"
                                  />
                                </div>
                              )}
                              <div className="min-w-0 flex-1">
                                {prod.badge && (
                                  <span className="inline-block text-[10px] font-semibold text-[#5e7a5a] bg-[#ecf3ea] px-2 py-0.5 rounded-full mb-1">
                                    {prod.badge}
                                  </span>
                                )}
                                <p className="text-xs font-bold text-[#2b2a33] leading-snug line-clamp-2 m-0">
                                  {prod.title}
                                </p>

                                {showLivePrice && (
                                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                    <span className="text-xs font-extrabold text-[#2b2a33]">
                                      {prod.price_display}
                                    </span>
                                    {prod.list_price_display &&
                                      prod.list_price_display !== prod.price_display && (
                                        <span className="text-[10px] line-through text-[#847d8b]">
                                          {prod.list_price_display}
                                        </span>
                                      )}
                                    {prod.savings_percentage && prod.savings_percentage > 0 ? (
                                      <span className="text-[10px] font-bold text-[#2f6f3e] bg-[#ecf3ea] px-1.5 py-0.5 rounded-full">
                                        -{prod.savings_percentage}%
                                      </span>
                                    ) : null}
                                    {prod.in_stock && (
                                      <span className="text-[10px] font-semibold text-[#2f6f3e]">
                                        ✓ En stock
                                      </span>
                                    )}
                                  </div>
                                )}

                                {showOutOfStock && (
                                  <p className="mt-1 text-[10px] font-semibold text-amber-800 m-0">
                                    ⚠️ Temporalmente sin stock
                                  </p>
                                )}

                                <a
                                  href={prod.url}
                                  target="_blank"
                                  rel="nofollow sponsored noopener noreferrer"
                                  onClick={() => trackProductClick(prod)}
                                  className="mt-2 inline-flex items-center justify-center w-full rounded-full bg-[#2b2a33] hover:bg-[#b8646a] text-white text-[11px] font-semibold py-1.5 px-3 transition-colors no-underline"
                                >
                                  {prod.cta_label || "Ver en Amazon"} (
                                  {prod.region === "US" ? "Amazon.com" : "Amazon.es"}) →
                                </a>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                      {liveFetchedFormatted && (
                        <p className="text-[10px] text-[#847d8b] px-1 m-0">
                          Precios Amazon.es consultados el {liveFetchedFormatted}. Enlaces de afiliado.
                        </p>
                      )}
                    </div>
                  )}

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

                  {m.role === "assistant" &&
                    idx === messages.length - 1 &&
                    m.options &&
                    m.options.length > 0 && (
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
              );
            })}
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
