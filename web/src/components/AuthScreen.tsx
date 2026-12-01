import { useState, type FormEvent } from "react";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../lib/firebase";
import { useI18n } from "../i18n";

const friendlyKey = (e: unknown) => {
  const code = (e as { code?: string }).code ?? "";
  if (code.includes("invalid-credential") || code.includes("wrong-password") || code.includes("user-not-found")) return "err.wrongCreds";
  if (code.includes("email-already-in-use")) return "err.emailInUse";
  if (code.includes("weak-password")) return "err.weakPassword";
  if (code.includes("invalid-email")) return "err.invalidEmail";
  if (code.includes("network")) return "err.network";
  return "err.generic";
};

export default function AuthScreen() {
  const { t } = useI18n();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      if (mode === "signin") await signInWithEmailAndPassword(auth, email.trim(), password);
      else await createUserWithEmailAndPassword(auth, email.trim(), password);
    } catch (e) {
      setErr(t(friendlyKey(e)));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <section className="auth-hero">
        <div className="brand brand-light">ArtiSAN<span>-AI</span></div>
        <h1>{t("auth.headline")}</h1>
        <p className="auth-lead">{t("auth.lead")}</p>
        <ul className="auth-points">
          <li>{t("auth.point1")}</li>
          <li>{t("auth.point2")}</li>
          <li>{t("auth.point3")}</li>
        </ul>
      </section>
      <section className="auth-form-wrap">
        <form className="auth-card" onSubmit={submit}>
          <h2>{mode === "signin" ? t("auth.welcomeBack") : t("auth.createAccount")}</h2>
          <p className="muted">{mode === "signin" ? t("auth.signinSub") : t("auth.signupSub")}</p>
          {err && <div className="alert-error" role="alert">{err}</div>}
          <label className="field">
            <span>{t("auth.email")}</span>
            <input type="email" required autoComplete="email" placeholder={t("auth.emailPlaceholder")} value={email} onChange={e => setEmail(e.target.value)} />
          </label>
          <label className="field">
            <span>{t("auth.password")}</span>
            <input type="password" required minLength={6} autoComplete={mode === "signin" ? "current-password" : "new-password"} placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} />
          </label>
          <button className="btn-primary btn-block" disabled={busy}>
            {busy && <span className="spinner" />}
            {mode === "signin" ? t("auth.signin") : t("auth.signup")}
          </button>
          <button type="button" className="btn-ghost" onClick={() => { setMode(m => (m === "signin" ? "signup" : "signin")); setErr(""); }}>
            {mode === "signin" ? t("auth.newHere") : t("auth.haveAccount")}
          </button>
        </form>
      </section>
    </div>
  );
}
