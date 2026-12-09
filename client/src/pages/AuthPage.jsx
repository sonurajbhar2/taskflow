import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { errMsg } from "../api.js";
import ThemeToggle from "../components/ThemeToggle.jsx";

export default function AuthPage({ mode }) {
  const { login, register } = useAuth();
  const isLogin = mode === "login";
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError("");
    try { await (isLogin ? login(form) : register(form)); }
    catch (err) { setError(errMsg(err)); setBusy(false); }
  };

  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <div className="absolute right-4 top-4"><ThemeToggle /></div>
      <form onSubmit={submit} className="glass w-full max-w-sm space-y-4 rounded-3xl p-8">
        <h1 className="text-2xl font-bold">{isLogin ? "Welcome back" : "Create your TaskFlow"}</h1>
        {!isLogin && (
          <label className="block text-sm">Name
            <input className="field mt-1" required autoComplete="name" value={form.name} onChange={set("name")} />
          </label>
        )}
        <label className="block text-sm">Email
          <input className="field mt-1" type="email" required autoComplete="email" value={form.email} onChange={set("email")} />
        </label>
        <label className="block text-sm">Password
          <input className="field mt-1" type="password" required minLength={6} autoComplete={isLogin ? "current-password" : "new-password"} value={form.password} onChange={set("password")} />
        </label>
        {error && <p role="alert" className="rounded-lg bg-red-500/15 px-3 py-2 text-sm text-red-700 dark:text-red-300">{error}</p>}
        <button className="btn btn-primary w-full" disabled={busy}>{busy ? "Please wait…" : isLogin ? "Log in" : "Sign up"}</button>
        <p className="text-center text-sm">
          {isLogin ? "No account? " : "Already registered? "}
          <Link className="font-medium text-indigo-600 underline dark:text-indigo-300" to={isLogin ? "/register" : "/login"}>{isLogin ? "Sign up" : "Log in"}</Link>
        </p>
      </form>
    </main>
  );
}
