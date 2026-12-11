import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY") || "";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

const SITE = "https://descansoprenatal.com";
const SOURCE_DOMAIN = "descansoprenatal.com";
const ALLOWED_MODELS = ["gpt-4o-mini", "gpt-4o"];

interface ArticleRow {
  slug: string;
  title: string;
  category: string;
  category_name: string;
  excerpt: string | null;
  featured_image: string | null;
  read_time: string | null;
  search_text: string | null;
}

interface ArticleCard {
  slug: string;
  title: string;
  category: string;
  categoryName: string;
  url: string;
  readTime: string;
  excerpt: string;
}

function calculateCostUsd(model: string, promptTokens: number, completionTokens: number): number {
  if (model.includes("mini")) {
    return Number((promptTokens * 0.00000015 + completionTokens * 0.0000006).toFixed(6));
  }
  return Number((promptTokens * 0.0000025 + completionTokens * 0.00001).toFixed(6));
}

const norm = (s: string) =>
  (s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const STOPWORDS = new Set([
  "como", "cual", "cuales", "que", "quien", "donde", "cuando", "por", "para", "con", "sin",
  "una", "uno", "unos", "unas", "los", "las", "del", "al", "hola", "buenas", "quiero",
  "puedo", "saber", "dime", "favor", "recomienda", "mejor", "mejores", "sobre", "este",
  "esta", "mas", "muy", "hay", "tiene", "son", "todo", "toda", "guia", "pagina",
]);

function extractTokens(text: string): string[] {
  return Array.from(
    new Set(
      norm(text)
        .split(" ")
        .filter((w) => w.length >= 3 && !STOPWORDS.has(w))
    )
  );
}

let catalogCache: { at: number; rows: ArticleRow[] } | null = null;

async function loadCatalog(): Promise<ArticleRow[]> {
  if (catalogCache && Date.now() - catalogCache.at < 10 * 60 * 1000 && catalogCache.rows.length > 0) {
    return catalogCache.rows;
  }
  const { data } = await supabase
    .from("descansoprenatal_articles")
    .select("slug, title, category, category_name, excerpt, featured_image, read_time, search_text")
    .eq("active", true)
    .limit(1200);
  const rows = (data || []) as ArticleRow[];
  catalogCache = { at: Date.now(), rows };
  return rows;
}

function findMatchingArticles(rows: ArticleRow[], query: string, limit = 3): ArticleCard[] {
  const tokens = extractTokens(query);
  if (tokens.length === 0 || rows.length === 0) return [];
  const scored: { row: ArticleRow; score: number }[] = [];
  for (const r of rows) {
    const hay = norm(`${r.title} ${r.category_name} ${r.search_text || ""}`);
    const titleNorm = norm(r.title);
    let score = 0;
    for (const tk of tokens) {
      if (titleNorm.includes(tk)) score += 3;
      else if (hay.includes(tk)) score += 1;
    }
    if (score > 0) scored.push({ row: r, score });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map(({ row }) => ({
    slug: row.slug,
    title: row.title,
    category: row.category,
    categoryName: row.category_name,
    url: `${SITE}/${row.category}/${row.slug}/`,
    readTime: row.read_time || "6 min",
    excerpt: row.excerpt || "",
  }));
}

function jsonResp(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const { data: cfgRow } = await supabase
      .from("descansoprenatal_chat_config")
      .select("*")
      .eq("id", "default")
      .maybeSingle();

    const config = cfgRow || {
      is_enabled: true,
      ai_model: "gpt-4o-mini",
      temperature: 0.35,
      max_messages_per_session: 30,
      daily_budget_usd: 5.0,
      welcome_message:
        "¡Hola! Soy la asistente de Descanso Prenatal. Puedo orientarte sobre sueño en el embarazo, almohadas, lactancia, licencias de maternidad y cuidados del bebé. ¿En qué te ayudo?",
      custom_instructions: "",
    };

    if (req.method === "GET") {
      return jsonResp({
        is_enabled: config.is_enabled,
        ai_model: ALLOWED_MODELS.includes(config.ai_model) ? config.ai_model : "gpt-4o-mini",
        welcome_message: config.welcome_message,
      });
    }

    const body = await req.json().catch(() => ({}));

    if (body.mode === "config") {
      return jsonResp({
        is_enabled: config.is_enabled,
        ai_model: ALLOWED_MODELS.includes(config.ai_model) ? config.ai_model : "gpt-4o-mini",
        welcome_message: config.welcome_message,
      });
    }

    if (body.mode === "track_click") {
      const targetUrl = String(body.target_url || "").slice(0, 500);
      if (targetUrl) {
        await supabase.from("descansoprenatal_chat_clicks").insert({
          session_id: body.session_id || null,
          visitor_id: String(body.visitor_id || "").slice(0, 120) || null,
          article_slug: String(body.article_slug || "").slice(0, 200) || null,
          article_title: String(body.article_title || "").slice(0, 240) || null,
          category: String(body.category || "").slice(0, 100) || null,
          target_url: targetUrl,
          page_url: String(body.page_url || SITE).slice(0, 500),
        });
        if (body.session_id) {
          const { data: sRow } = await supabase
            .from("descansoprenatal_chat_sessions")
            .select("clicks_count, clicked_urls")
            .eq("id", body.session_id)
            .maybeSingle();
          if (sRow) {
            const urls = Array.isArray(sRow.clicked_urls) ? [...sRow.clicked_urls, targetUrl] : [targetUrl];
            await supabase
              .from("descansoprenatal_chat_sessions")
              .update({ clicks_count: (sRow.clicks_count || 0) + 1, clicked_urls: urls.slice(-20) })
              .eq("id", body.session_id);
          }
        }
      }
      return jsonResp({ ok: true });
    }

    if (!config.is_enabled) {
      return jsonResp({
        reply: "El asistente se encuentra temporalmente desactivado. Puedes explorar nuestras guías desde el menú superior.",
        recommended_articles: [],
        suggested_options: [],
      });
    }

    const userMessage = String(body.message || "").trim().slice(0, 800);
    if (!userMessage) return jsonResp({ error: "Mensaje vacío" }, 400);

    const visitorId = String(body.visitor_id || "anon").slice(0, 120);
    const pageUrl = String(body.page_url || `${SITE}/`).slice(0, 500);
    const userAgent = (req.headers.get("user-agent") || "").slice(0, 300);

    // Daily budget check
    const utcMidnight = new Date();
    utcMidnight.setUTCHours(0, 0, 0, 0);
    const { data: todaySessions } = await supabase
      .from("descansoprenatal_chat_sessions")
      .select("estimated_cost_usd")
      .gte("last_message_at", utcMidnight.toISOString());
    const spentToday = (todaySessions || []).reduce(
      (acc: number, row: { estimated_cost_usd: number }) => acc + Number(row.estimated_cost_usd || 0),
      0
    );
    if (spentToday >= Number(config.daily_budget_usd || 5.0)) {
      return jsonResp({
        reply:
          "Hoy hemos alcanzado el límite diario de consultas del asistente. Puedes usar nuestras calculadoras y guías gratuitas en el menú superior.",
        recommended_articles: [],
        suggested_options: [],
      });
    }

    const activeModel = ALLOWED_MODELS.includes(config.ai_model) ? config.ai_model : "gpt-4o-mini";

    // Get or create session
    let sessionId: string | null = body.session_id || null;
    let sessionRow: Record<string, unknown> | null = null;
    if (sessionId) {
      const { data } = await supabase
        .from("descansoprenatal_chat_sessions")
        .select("*")
        .eq("id", sessionId)
        .maybeSingle();
      if (data) sessionRow = data;
      else sessionId = null;
    }

    if (!sessionId) {
      const { data: created } = await supabase
        .from("descansoprenatal_chat_sessions")
        .insert({
          visitor_id: visitorId,
          page_url: pageUrl,
          user_agent: userAgent,
          first_user_message: userMessage,
          last_user_message: userMessage,
          model_used: activeModel,
        })
        .select("*")
        .single();
      sessionRow = created;
      sessionId = created?.id || null;
    }

    const currentMsgCount = Number(sessionRow?.messages_count || 0);
    if (currentMsgCount >= Number(config.max_messages_per_session || 30) * 2) {
      return jsonResp({
        session_id: sessionId,
        reply:
          "Llegamos al máximo de mensajes para esta conversación. Te invitamos a revisar nuestras guías detalladas en el sitio o iniciar una nueva consulta más tarde.",
        recommended_articles: [],
        suggested_options: [],
      });
    }

    // Save user message
    if (sessionId) {
      await supabase.from("descansoprenatal_chat_messages").insert({
        session_id: sessionId,
        role: "user",
        content: userMessage,
      });
    }

    // Fetch last 8 messages for context
    const history: { role: "user" | "assistant"; content: string }[] = [];
    if (sessionId) {
      const { data: prevMsgs } = await supabase
        .from("descansoprenatal_chat_messages")
        .select("role, content")
        .eq("session_id", sessionId)
        .order("created_at", { ascending: false })
        .limit(8);
      if (prevMsgs) {
        for (const m of [...prevMsgs].reverse()) {
          history.push({ role: m.role as "user" | "assistant", content: m.content });
        }
      }
    }
    if (history.length === 0) history.push({ role: "user", content: userMessage });

    // Search site catalog for relevant articles
    const catalog = await loadCatalog();
    const matched = findMatchingArticles(catalog, userMessage, 3);
    const catalogContext =
      matched.length > 0
        ? matched.map((a) => `- ${a.title} (${a.url})`).join("\n")
        : "- Calculadora de descanso prenatal (https://descansoprenatal.com/herramientas/calculadora-descanso-prenatal/)\n- Calculadora de semanas de embarazo (https://descansoprenatal.com/herramientas/calculadora-semanas-de-embarazo/)";

    const systemPrompt = `Eres la Asistente Editorial IA de Descanso Prenatal (${SITE}).
Responde SIEMPRE en español claro, cálido, empático y conciso (máximo 2-3 párrafos breves).
Reglas obligatorias:
1. NUNCA emitas diagnósticos médicos ni prescribas medicamentos.
2. Ante cualquier consulta clínica, síntoma de embarazo/posparto o duda sobre el bebé, añade siempre una recomendación breve de consultar con su médico obstetra, matrona o pediatra.
3. Ante consultas sobre licencias de maternidad, descanso prenatal/postnatal o subsidios, recuerda verificar siempre los requisitos vigentes ante la entidad oficial de su país (EsSalud/MTPE, ChileAtiende/DT, EPS/Mintrabajo, IMSS, Seguridad Social, ANSES o IESS).
4. Apóyate en las guías disponibles del sitio cuando sean relevantes:
${catalogContext}
${config.custom_instructions ? `\nInstrucciones adicionales:\n${config.custom_instructions}` : ""}

Devuelve EXCLUSIVAMENTE un objeto JSON válido con estas claves:
{
  "reply": "Tu respuesta en español clara y útil",
  "suggested_options": ["Hasta 3 preguntas breves de seguimiento en español"]
}`;

    let replyText =
      "Gracias por tu consulta. Te recomiendo explorar las guías recomendadas aquí abajo y confirmar cualquier duda clínica o laboral con tu obstetra o la entidad oficial de tu país.";
    let suggestedOptions: string[] = [
      "¿Qué almohada prenatal conviene más?",
      "Calcular mi descanso prenatal",
    ];
    let promptTokens = 0;
    let completionTokens = 0;

    if (OPENAI_API_KEY) {
      const oaRes = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${OPENAI_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: activeModel,
          temperature: Number(config.temperature || 0.35),
          max_tokens: 700,
          response_format: { type: "json_object" },
          messages: [{ role: "system", content: systemPrompt }, ...history],
        }),
      });
      const oaJson = await oaRes.json().catch(() => ({}));
      promptTokens = Number(oaJson?.usage?.prompt_tokens || 0);
      completionTokens = Number(oaJson?.usage?.completion_tokens || 0);
      const rawContent = oaJson?.choices?.[0]?.message?.content;
      if (rawContent) {
        try {
          const parsed = JSON.parse(rawContent);
          if (typeof parsed.reply === "string" && parsed.reply.trim()) {
            replyText = parsed.reply.trim();
          }
          if (Array.isArray(parsed.suggested_options)) {
            suggestedOptions = parsed.suggested_options
              .map((s: unknown) => String(s).trim())
              .filter(Boolean)
              .slice(0, 3);
          }
        } catch {
          replyText = rawContent;
        }
      }
    }

    const totalTokens = promptTokens + completionTokens;
    const costUsd = calculateCostUsd(activeModel, promptTokens, completionTokens);

    if (sessionId) {
      await supabase.from("descansoprenatal_chat_messages").insert({
        session_id: sessionId,
        role: "assistant",
        content: replyText,
        recommended_articles: matched,
        suggested_options: suggestedOptions,
        model: activeModel,
        prompt_tokens: promptTokens,
        completion_tokens: completionTokens,
        total_tokens: totalTokens,
        cost_usd: costUsd,
      });

      await supabase
        .from("descansoprenatal_chat_sessions")
        .update({
          last_user_message: userMessage,
          messages_count: currentMsgCount + 2,
          recommended_articles: matched,
          prompt_tokens: Number(sessionRow?.prompt_tokens || 0) + promptTokens,
          completion_tokens: Number(sessionRow?.completion_tokens || 0) + completionTokens,
          total_tokens: Number(sessionRow?.total_tokens || 0) + totalTokens,
          estimated_cost_usd: Number(
            (Number(sessionRow?.estimated_cost_usd || 0) + costUsd).toFixed(6)
          ),
          model_used: activeModel,
          last_message_at: new Date().toISOString(),
        })
        .eq("id", sessionId);
    }

    if (totalTokens > 0) {
      await supabase.from("token_usage").insert({
        source: SOURCE_DOMAIN,
        content_type: "ai_chat",
        model: activeModel,
        prompt_tokens: promptTokens,
        completion_tokens: completionTokens,
        total_tokens: totalTokens,
        estimated_cost_usd: costUsd,
      });
    }

    return jsonResp({
      session_id: sessionId,
      reply: replyText,
      recommended_articles: matched,
      suggested_options: suggestedOptions,
      model: activeModel,
    });
  } catch (err) {
    return jsonResp(
      {
        reply:
          "Tuvimos un inconveniente momentáneo al procesar tu consulta. Inténtalo nuevamente o explora nuestras guías desde el menú principal.",
        recommended_articles: [],
        suggested_options: [],
        error: String(err),
      },
      200
    );
  }
});
