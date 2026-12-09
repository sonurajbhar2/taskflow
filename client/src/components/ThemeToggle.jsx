import { useEffect, useState } from "react";

const apply = (dark) => {
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.classList.toggle("light", !dark);
};

export default function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));

  // Follow the OS setting live until the user picks a theme explicitly
  useEffect(() => {
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e) => { if (!localStorage.getItem("theme")) { apply(e.matches); setDark(e.matches); } };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const toggle = () => {
    const next = !dark;
    localStorage.setItem("theme", next ? "dark" : "light");
    apply(next);
    setDark(next);
  };

  return (
    <button type="button" onClick={toggle} className="btn btn-ghost" aria-pressed={dark} aria-label="Dark mode">
      {dark ? "🌙 Dark" : "☀️ Light"}
    </button>
  );
}
