import { useState } from "react";

const hindi = {
  "Welcome back!": "वापसी पर स्वागत है!",
  "Log in to manage your service requests.": "अपने आवेदन देखने के लिए लॉग इन करें।",
  "Create your account": "अपना खाता बनाएँ",
  "Sign up to book and track services.": "सेवाएँ बुक करने के लिए साइन अप करें।",
  "Log in": "लॉग इन",
  "Sign up": "साइन अप",
  "Full name": "पूरा नाम",
  "Email address": "ईमेल पता",
  "Password": "पासवर्ड",
  "At least 8 characters": "कम से कम 8 अक्षर",
  "Forgot password?": "पासवर्ड भूल गए?",
  "Password reset is not available yet.": "पासवर्ड बदलने की सुविधा अभी उपलब्ध नहीं है।",
  "Account created. Please log in.": "खाता बन गया। अब लॉग इन करें।",
  "Email already registered": "यह ईमेल पहले से दर्ज है",
  "Fill all fields; password needs 8+ characters": "सभी जानकारी भरें; पासवर्ड में कम से कम 8 अक्षर हों",
  "Wrong email or password": "ईमेल या पासवर्ड गलत है",
  "Enter email and password": "ईमेल और पासवर्ड डालें",
  "Server not reachable": "सर्वर से संपर्क नहीं हो पा रहा",
};

const box = "mt-1 w-full rounded-xl border border-[#E5E5ED] bg-[#F7F7FA] px-4 py-3 font-normal focus:border-[#514F9B] focus:outline-none";

function Login({ onLogin, t }) {
  const [isNew, setIsNew] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const isHindi = t("Home") !== "Home";
  const tr = (text) => (isHindi ? hindi[text] || t(text) : text);

  function switchTo(value) {
    setIsNew(value);
    setMessage("");
  }

  function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    fetch(`http://localhost:5000/api/${isNew ? "register" : "login"}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.token) return onLogin(data);
        if (data.error) return setMessage(data.error);
        setIsNew(false);
        setPassword("");
        setMessage("Account created. Please log in.");
      })
      .catch(() => setMessage("Server not reachable"));
  }

  const tab = (active) =>
    `flex-1 rounded-lg py-2 font-bold ${active ? "bg-[#363477] text-white shadow" : "text-[#73788A] hover:bg-white"}`;

  return (
    <form onSubmit={handleSubmit} className="space-y-5 py-3">
      <div className="text-center">
        <h2 className="text-2xl font-extrabold">{tr(isNew ? "Create your account" : "Welcome back!")}</h2>
        <p className="text-sm text-[#73788A]">{tr(isNew ? "Sign up to book and track services." : "Log in to manage your service requests.")}</p>
      </div>

      <div className="flex gap-1 rounded-xl bg-[#F7F7FA] p-1">
        <button type="button" onClick={() => switchTo(false)} className={tab(!isNew)}>{tr("Log in")}</button>
        <button type="button" onClick={() => switchTo(true)} className={tab(isNew)}>{tr("Sign up")}</button>
      </div>

      {isNew && (
        <label className="block text-sm font-semibold">
          {tr("Full name")}
          <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required className={box} />
        </label>
      )}

      <label className="block text-sm font-semibold">
        {tr("Email address")}
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required className={box} />
      </label>

      <div>
        <label className="block text-sm font-semibold">
          {tr("Password")}
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={isNew ? "new-password" : "current-password"} minLength={isNew ? 8 : undefined} placeholder={isNew ? tr("At least 8 characters") : ""} required className={box} />
        </label>
        {!isNew && (
          <div className="mt-2 text-right">
            <button type="button" onClick={() => setMessage("Password reset is not available yet.")} className="text-sm font-semibold text-[#514F9B] hover:underline">
              {tr("Forgot password?")}
            </button>
          </div>
        )}
      </div>

      <button className="w-full rounded-full bg-[#363477] py-3 font-semibold text-white hover:bg-[#524E9C]">
        {tr(isNew ? "Sign up" : "Log in")}
      </button>
      {message && <p role="status" className="text-center text-sm font-semibold">{tr(message)}</p>}
    </form>
  );
}

export default Login;