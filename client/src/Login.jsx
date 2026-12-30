import { useState } from "react";

function Login({ onLogin }) {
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

  const box = "w-full rounded-full border-2 border-green-900 bg-white px-4 py-3";

  return (
    <form onSubmit={handleSubmit} className="mb-4 space-y-3">
      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className={box} />
      <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className={box} />
      <button className="w-full rounded-full bg-green-900 py-3 text-white">Log in</button>
      <p className="text-red-700">{error}</p>
    </form>
  );
}

export default Login;