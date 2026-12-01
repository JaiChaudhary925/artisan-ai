import { useEffect, useRef, useState } from "react";
import { api, errText } from "../../lib/api";
import { useI18n } from "../../i18n";
import type { Product, Story } from "../../types";

const TONE_KEYS: Record<Story["tone"], string> = {
  heritage: "tone.heritage",
  customer: "tone.customer",
  seo: "tone.seo",
};

const platformText = (s: Story, p: "etsy" | "amazon" | "instagram") =>
  p === "etsy"
    ? `${s.titleSuggestion ?? s.title}\n\n${s.description}\n\nTags: ${(s.tags ?? []).join(", ")}`
    : p === "amazon"
      ? `${s.titleSuggestion ?? s.title}\n\n${(s.bullets ?? []).map(b => `• ${b}`).join("\n")}\n\n${s.description}`
      : `${s.description}\n\n${(s.hashtags ?? []).join(" ")}`;

const words = (t: string) => t.trim().split(/\s+/).filter(Boolean).length;

export default function StoryWeaver({ initial, onUpdate }: { initial: Product; onUpdate: (p: Product) => void }) {
  const { t, lang } = useI18n();
  const [p, setP] = useState(initial);
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const prevLang = useRef(lang);

  const run = async (label: string, fn: () => Promise<Product>) => {
    setBusy(label);
    setMsg(null);
    try {
      const next = await fn();
      setP(next);
      onUpdate(next);
      setMsg({ kind: "ok", text: t("weaver.done") });
    } catch (e) {
      setMsg({ kind: "err", text: errText(e, t("err.generic")) });
    } finally {
      setBusy("");
    }
  };

  useEffect(() => {
    if (prevLang.current === lang) return;
    prevLang.current = lang;
    const hasStories = (p.stories?.length ?? 0) > 0;
    if (!hasStories || busy) return;
    run(t("weaver.reweaving"), () => api.regenerate(p.productId, lang));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  const copy = async (text: string, what: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setMsg({ kind: "ok", text: t("weaver.copied", { what }) });
    } catch {
      setMsg({ kind: "err", text: t("weaver.clipboardFail") });
    }
  };

  const stories = p.stories ?? [];
  const hasVision = Boolean(p.visionAnalysis);

  return (
    <section style={{ display: "grid", gap: "1.1rem" }}>
      <div className="weaver-head">
        <div>
          <h2>{t("weaver.title")}</h2>
          <p className="muted small">
            {stories.length ? t("weaver.subCount", { n: stories.length }) : t("weaver.subEmpty")}
          </p>
        </div>
        <button
          className="btn-primary"
          disabled={!!busy}
          onClick={() =>
            run(
              stories.length ? t("weaver.reweaving") : t("weaver.analyzing"),
              () => (stories.length ? api.regenerate(p.productId, lang) : api.generate(p.productId, lang)),
            )
          }
        >
          {busy && <span className="spinner" />}
          {stories.length ? t("weaver.regenerate") : hasVision ? t("weaver.generate") : t("weaver.analyzeGenerate")}
        </button>
      </div>

      {busy && <p className="busy" role="status"><span className="spinner spinner-dark" /> {busy}</p>}
      {msg && <div className={msg.kind === "ok" ? "alert-ok" : "alert-error"} role={msg.kind === "ok" ? "status" : "alert"}>{msg.text}</div>}
      {p.error && !busy && <div className="alert-error" role="alert">{t("err.generation")}</div>}

      {stories.length === 0 ? (
        <div className="empty">
          <h3>{t("weaver.nothingTitle")}</h3>
          <p>{t("weaver.nothingPre")}<b>{t("weaver.analyzeGenerate")}</b>{t("weaver.nothingPost")}</p>
        </div>
      ) : (
        <div className="story-grid">
          {stories.map(s => (
            <article key={s.id} className={`card story-card${p.selectedStoryId === s.id ? " selected" : ""}`}>
              <div className="story-top">
                <span className={`tone-pill tone-${s.tone}`}>{t(TONE_KEYS[s.tone])}</span>
                {p.selectedStoryId === s.id && <span className="badge badge-ok">{t("weaver.selected")}</span>}
              </div>
              <h3>{s.title}</h3>
              <p className="story-desc">{s.description} <span className="wordcount">{t("weaver.words", { n: words(s.description) })}</span></p>

              {s.bullets?.length ? <ul className="story-bullets">{s.bullets.map((b, i) => <li key={i}>{b}</li>)}</ul> : null}

              {s.titleSuggestion && (
                <div className="story-box"><b>{t("weaver.shortTitle", { n: s.titleSuggestion.length })}</b><span>{s.titleSuggestion}</span></div>
              )}
              {s.metaDescription && (
                <div className="story-box"><b>{t("weaver.metaDescription", { n: s.metaDescription.length })}</b><span>{s.metaDescription}</span></div>
              )}
              {s.tags?.length && (
                <div className="tag-row">{s.tags.map(tg => <span key={tg} className="chip chip-plain">{tg}</span>)}</div>
              )}
              {s.hashtags?.length && <p className="small muted">{s.hashtags.join(" ")}</p>}

              <div className="copy-row">
                <button
                  className="btn-primary btn-small"
                  disabled={!!busy}
                  onClick={() => run(t("weaver.savingSelection"), () => api.select(p.productId, s.id))}
                >
                  {p.selectedStoryId === s.id ? t("weaver.selectedCheck") : t("weaver.select")}
                </button>
                {(["etsy", "amazon", "instagram"] as const).map(k => (
                  <button key={k} className="btn-outline btn-small" onClick={() => copy(platformText(s, k), `${k} copy`)}>{t("weaver.copy", { platform: k })}</button>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
