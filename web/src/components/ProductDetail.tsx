import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, errText } from "../lib/api";
import { useI18n } from "../i18n";
import type { Product } from "../types";
import StatusBadge from "./StatusBadge";
import VisionPanel from "./VisionPanel";
import StoryWeaver from "./story-weaver/StoryWeaver";

export default function ProductDetail() {
  const { t } = useI18n();
  const { id } = useParams<{ id: string }>();
  const nav = useNavigate();
  const [p, setP] = useState<Product | null>(null);
  const [err, setErr] = useState("");
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    try { setP(await api.get(id)); setErr(""); }
    catch (e) { setErr(errText(e, t("err.generic"))); }
  }, [id, t]);

  useEffect(() => { load(); }, [load]);

  const remove = async () => {
    if (!p || !window.confirm(t("detail.deleteConfirm", { name: p.name }))) return;
    setDeleting(true);
    try { await api.remove(p.productId); nav("/"); }
    catch (e) { setErr(errText(e, t("err.generic"))); setDeleting(false); }
  };

  if (err && !p) {
    return (
      <div className="empty">
        <h3>{t("detail.loadFailTitle")}</h3>
        <p>{err}</p>
        <Link className="btn-outline" to="/">{t("detail.backToStudio")}</Link>
      </div>
    );
  }

  if (!p) return <div className="busy"><span className="spinner spinner-dark" /> {t("detail.loading")}</div>;

  return (
    <>
      <Link to="/" className="back-link">{t("detail.back")}</Link>

      <div className="page-head">
        <div>
          <div style={{ display: "flex", gap: "0.7rem", alignItems: "center", flexWrap: "wrap" }}>
            <h1>{p.name}</h1>
            <StatusBadge status={p.status} />
          </div>
          <p className="lead">{p.category}</p>
        </div>
        <button className="btn-danger" onClick={remove} disabled={deleting}>{deleting && <span className="spinner" />}{deleting ? t("detail.deleting") : t("detail.delete")}</button>
      </div>

      {err && <div className="alert-error" role="alert">{err}</div>}

      <div className="detail-grid">
        <aside className="detail-side">
          <div className="card detail-media">
            <img src={p.imageUrl} alt={p.name} />
            <div className="detail-body">
              <dl className="meta-list">
                <div><dt>{t("detail.category")}</dt><dd>{p.category}</dd></div>
                <div><dt>{t("detail.artisanDescription")}</dt><dd>{p.description}</dd></div>
              </dl>
            </div>
          </div>
          {p.visionAnalysis && <VisionPanel v={p.visionAnalysis} />}
        </aside>

        <StoryWeaver key={p.productId} initial={p} onUpdate={setP} />
      </div>
    </>
  );
}
