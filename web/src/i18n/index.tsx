import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { DEFAULT_LANG, isSupported, languageByCode } from "./languages";
import en from "./locales/en.json";
import as from "./locales/as.json";
import bn from "./locales/bn.json";
import brx from "./locales/brx.json";
import doi from "./locales/doi.json";
import gu from "./locales/gu.json";
import hi from "./locales/hi.json";
import kn from "./locales/kn.json";
import ks from "./locales/ks.json";
import kok from "./locales/kok.json";
import mai from "./locales/mai.json";
import ml from "./locales/ml.json";
import mni from "./locales/mni.json";
import mr from "./locales/mr.json";
import ne from "./locales/ne.json";
import or from "./locales/or.json";
import pa from "./locales/pa.json";
import sa from "./locales/sa.json";
import sat from "./locales/sat.json";
import sd from "./locales/sd.json";
import ta from "./locales/ta.json";
import te from "./locales/te.json";
import ur from "./locales/ur.json";

const catalogs: Record<string, Record<string, string>> = {
  en, as, bn, brx, doi, gu, hi, kn, ks, kok, mai, ml, mni, mr, ne, or, pa, sa, sat, sd, ta, te, ur,
};

const ENGLISH = en as Record<string, string>;

type Vars = Record<string, string | number>;
interface I18nValue {
  lang: string;
  setLang: (code: string) => void;
  t: (key: string, vars?: Vars) => string;
}

const Ctx = createContext<I18nValue | null>(null);
const STORAGE_KEY = "artisan.lang";

function initialLang(): string {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && isSupported(saved)) return saved;
  } catch { /* ignore */ }
  const nav = typeof navigator !== "undefined" ? navigator.language?.split("-")[0] : "";
  return nav && isSupported(nav) ? nav : DEFAULT_LANG;
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<string>(initialLang);

  useEffect(() => {
    const meta = languageByCode(lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = meta.rtl ? "rtl" : "ltr";
    try { localStorage.setItem(STORAGE_KEY, lang); } catch { /* ignore */ }
  }, [lang]);

  const setLang = useCallback((code: string) => { if (isSupported(code)) setLangState(code); }, []);

  const t = useCallback((key: string, vars?: Vars) => {
    const dict = catalogs[lang] ?? {};
    let s = dict[key] ?? ENGLISH[key] ?? key;
    if (vars) for (const k of Object.keys(vars)) s = s.split(`{${k}}`).join(String(vars[k]));
    return s;
  }, [lang]);

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n(): I18nValue {
  const v = useContext(Ctx);
  if (!v) throw new Error("useI18n must be used within I18nProvider");
  return v;
}
