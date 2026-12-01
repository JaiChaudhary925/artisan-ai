import { useEffect, useState } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { Navigate, Route, Routes } from "react-router-dom";
import { auth } from "./lib/firebase";
import { useI18n } from "./i18n";
import AuthScreen from "./components/AuthScreen";
import Navbar from "./components/Navbar";
import Dashboard from "./components/Dashboard";
import ProductDetail from "./components/ProductDetail";

export default function App() {
  const { t } = useI18n();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => onAuthStateChanged(auth, u => { setUser(u); setLoading(false); }), []);

  if (loading) return <div className="splash"><span className="spinner spinner-dark" /> {t("app.loading")}</div>;
  if (!user) return <AuthScreen />;

  return (
    <div className="app">
      <Navbar user={user} />
      <main className="container">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="footer">{t("app.footer")}</footer>
    </div>
  );
}
