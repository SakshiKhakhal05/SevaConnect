import { useState } from "react";

function Login({ onLogin, t }) {
  const [isNew, setIsNew] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    const path = isNew ? "register" : "login";
    fetch(`http://localhost:5000/api/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.token) return onLogin(data);
        if (data.error) return setMessage(data.error);
        setIsNew(false);
        setMessage("Account created");
      })
      .catch(() => setMessage("Server not reachable"));
  }

  const box = "w-full rounded-full border bg-white px-4 py-3";

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {isNew && (
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t("Name")} className={box} />
      )}
      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t("Email")} className={box} />
      <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t("Password")} className={box} />
      <button className="w-full rounded-full bg-green-800 py-3 text-white">
        {t(isNew ? "Sign up" : "Log in")}
      </button>
      <button type="button" onClick={() => { setIsNew(!isNew); setMessage(""); }} className="w-full underline">
        {t(isNew ? "Already have an account? Log in" : "New here? Sign up")}
      </button>
      <p>{t(message)}</p>
    </form>
  );
}

export default Login;