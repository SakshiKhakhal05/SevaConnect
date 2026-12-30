import { useState } from "react";

function Login({ onLogin, t }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    setError("");
    fetch("http://localhost:5000/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    })
      .then((res) => res.json())
      .then((data) => (data.token ? onLogin(data) : setError(data.error)))
      .catch(() => setError("Server not reachable"));
  }

  const box = "w-full rounded-full border bg-white px-4 py-3";

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t("Email")} className={box} />
      <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t("Password")} className={box} />
      <button className="w-full rounded-full bg-green-800 py-3 text-white">{t("Log in")}</button>
      <p className="text-red-700">{t(error)}</p>
    </form>
  );
}

export default Login;