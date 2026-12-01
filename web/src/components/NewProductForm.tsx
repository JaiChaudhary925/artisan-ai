import { useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { api, errText } from "../lib/api";
import { useI18n } from "../i18n";

const CATEGORY_KEYS = ["cat.ceramics", "cat.textiles", "cat.jewellery", "cat.woodwork", "cat.metalwork", "cat.basketry", "cat.leather", "cat.stone", "cat.painting", "cat.other"];
const MAX = 10 * 1024 * 1024;

export default function NewProductForm({ onDone }: { onDone: () => void }) {
  const { t } = useI18n();
  const nav = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const pick = (f?: File) => {
    setErr("");
    if (!f) return;
    if (!f.type.startsWith("image/")) return setErr(t("form.imageType"));
    if (f.size > MAX) return setErr(t("form.imageTooLarge"));
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const clear = () => { setFile(null); setPreview(""); if (fileRef.current) fileRef.current.value = ""; };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!file) return setErr(t("form.addPhotoFirst"));
    setErr("");
    try {
      setBusy(t("form.uploading"));
      const { imageUrl, imagePath } = await api.uploadImage(file);
      setBusy(t("form.saving"));
      const p = await api.create({ name: name.trim(), category: category.trim() || t("cat.other"), description: description.trim(), imageUrl, imagePath });
      nav(`/products/${p.productId}`);
    } catch (e) {
      setErr(errText(e, t("err.generic")));
      setBusy("");
    }
  };

  return (
    <form className="card form-panel" onSubmit={submit}>
      <div>
        <h2>{t("form.title")}</h2>
        <p className="muted small">{t("form.sub")}</p>
      </div>
      {err && <div className="alert-error" role="alert">{err}</div>}
      <div className="form-grid">
        <div className="field dropzone full">
          <span>{t("form.photo")}</span>
          {preview ? (
            <div className="dropzone-preview">
              <img src={preview} alt={t("form.photo")} />
              <button type="button" className="btn-outline btn-small" onClick={clear}>{t("form.replacePhoto")}</button>
            </div>
          ) : (
            <label className="dropzone-box" onClick={() => fileRef.current?.click()}>
              <strong>{t("form.choosePhoto")}</strong>
              <span className="hint">{t("form.photoHint")}</span>
              <input ref={fileRef} type="file" accept="image/*" onChange={e => pick(e.target.files?.[0])} />
            </label>
          )}
        </div>
        <label className="field">
          <span>{t("form.name")}</span>
          <input required value={name} onChange={e => setName(e.target.value)} placeholder={t("form.namePlaceholder")} />
        </label>
        <label className="field">
          <span>{t("form.category")}</span>
          <input list="category-options" value={category} onChange={e => setCategory(e.target.value)} placeholder={t("form.categoryPlaceholder")} />
          <datalist id="category-options">{CATEGORY_KEYS.map(k => <option key={k} value={t(k)} />)}</datalist>
        </label>
        <label className="field full">
          <span>{t("form.description")}</span>
          <textarea
            required
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder={t("form.descriptionPlaceholder")}
          />
          <span className="hint">{t("form.descriptionHint")}</span>
        </label>
      </div>
      <div className="form-actions">
        <button className="btn-primary" disabled={!!busy}>{busy && <span className="spinner" />}{busy || t("form.create")}</button>
        <button type="button" className="btn-outline" onClick={onDone} disabled={!!busy}>{t("form.cancel")}</button>
      </div>
    </form>
  );
}
