import { useI18n } from "../i18n";
import type { VisionAnalysis } from "../types";

export default function VisionPanel({ v }: { v: VisionAnalysis }) {
  const { t } = useI18n();
  const conf = (n?: number) => (n === undefined ? null : t("vision.confidence", { n: Math.round(n * 100) }));
  const flagged = (v.safeSearch?.adult ?? "OK") === "LIKELY" || (v.safeSearch?.adult ?? "OK") === "VERY_LIKELY";
  return (
    <section className="card vision">
      <h3>{t("vision.title")}</h3>
      <div className="vision-object">
        {v.object ?? t("vision.handmade")}
        {conf(v.confidence) && <span className="badge badge-neutral">{conf(v.confidence)}</span>}
      </div>

      {v.dominantColors.length > 0 && (
        <div className="vision-section">
          <h4>{t("vision.dominantColors")}</h4>
          <div className="swatches">
            {v.dominantColors.map(c => <span key={c} className="swatch" style={{ background: c }} title={c} />)}
          </div>
        </div>
      )}

      {[[t("vision.materials"), v.material], [t("vision.stylePattern"), [...v.style, ...v.pattern]]].map(([title, list]) =>
        (list as string[]).length ? (
          <div className="vision-section" key={title as string}>
            <h4>{title as string}</h4>
            <div className="chips">{(list as string[]).map(m => <span key={m} className="chip">{m}</span>)}</div>
          </div>
        ) : null,
      )}

      {v.labels.length > 0 && (
        <div className="vision-section">
          <h4>{t("vision.keyLabels")}</h4>
          <div className="chips">
            {v.labels.slice(0, 8).map(l => <span key={l.description} className="chip chip-plain" title={`${Math.round(l.score * 100)}%`}>{l.description}</span>)}
          </div>
        </div>
      )}

      {v.webEntities.length > 0 && (
        <div className="vision-section">
          <h4>{t("vision.webContext")}</h4>
          <div className="chips">{v.webEntities.map(e => <span key={e.description} className="chip chip-plain">{e.description}</span>)}</div>
        </div>
      )}

      {v.textDetected.length > 0 && (
        <div className="vision-section">
          <h4>{t("vision.textInPhoto")}</h4>
          <p className="small muted">{v.textDetected.join(" · ")}</p>
        </div>
      )}

      {flagged && <div className="alert-error">{t("vision.safeFlag")}</div>}
    </section>
  );
}
