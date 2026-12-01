import { signOut } from "firebase/auth";
import type { User } from "firebase/auth";
import { Link } from "react-router-dom";
import { auth } from "../lib/firebase";
import { useI18n } from "../i18n";
import { LANGUAGES } from "../i18n/languages";

export default function Navbar({ user }: { user: User }) {
  const { t, lang, setLang } = useI18n();
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">ArtiSAN<span>-AI</span></Link>
        <span className="brand-tag">{t("nav.tagline")}</span>
        <span className="nav-spacer" />
        <select className="lang-picker" value={lang} onChange={e => setLang(e.target.value)} aria-label={t("nav.language")} title={t("nav.language")}>
          {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.native}</option>)}
        </select>
        <span className="user-email" title={user.email ?? ""}>{user.email}</span>
        <button className="btn-outline" onClick={() => signOut(auth)}>{t("nav.signOut")}</button>
      </div>
    </header>
  );
}
