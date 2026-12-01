import { useCallback, useEffect, useState } from "react";
import { api, errText } from "../lib/api";
import { useI18n } from "../i18n";
import type { Product } from "../types";
import ProductCard from "./ProductCard";
import NewProductForm from "./NewProductForm";

export default function Dashboard() {
  const { t } = useI18n();
  const [items, setItems] = useState<Product[] | null>(null);
  const [err, setErr] = useState("");
  const [adding, setAdding] = useState(false);

  const load = useCallback(async () => {
    try { setItems(await api.list()); setErr(""); }
    catch (e) { setErr(errText(e, t("err.generic"))); setItems([]); }
  }, [t]);

  useEffect(() => { load(); }, [load]);

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{t("dash.studio")}</h1>
          <p className="lead">{t("dash.lead")}</p>
        </div>
        <button className="btn-primary" onClick={() => setAdding(a => !a)}>{adding ? t("dash.close") : t("dash.newListing")}</button>
      </div>

      {adding && <NewProductForm onDone={() => setAdding(false)} />}

      {err && <div className="alert-error" role="alert">{err}</div>}

      {items === null ? (
        <div className="busy"><span className="spinner spinner-dark" /> {t("dash.loading")}</div>
      ) : items.length === 0 && !adding ? (
        <div className="empty">
          <h3>{t("dash.emptyTitle")}</h3>
          <p>{t("dash.emptyBody")}</p>
          <button className="btn-primary" onClick={() => setAdding(true)}>{t("dash.emptyCta")}</button>
        </div>
      ) : (
        <div className="grid">{items.map(p => <ProductCard key={p.productId} p={p} />)}</div>
      )}
    </>
  );
}
