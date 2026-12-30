import { useEffect, useState } from "react";
import Login from "./Login.jsx";
import Book from "./Book.jsx";
import MyRequests from "./MyRequests.jsx";
import Dashboard from "./Dashboard.jsx";
import { translate } from "./lang.js";

const card = "rounded-3xl bg-white p-5 shadow-md";

function App() {
  const [services, setServices] = useState([]);
  const [message, setMessage] = useState("Loading...");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [ticked, setTicked] = useState([]);
    const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("user")));
      useEffect(() => {
    if (user) localStorage.setItem("user", JSON.stringify(user));
    else localStorage.removeItem("user");
  }, [user]);
  const [page, setPage] = useState("home");
  const [lang, setLang] = useState("en");

  const t = (text) => translate(lang, text);
  const serviceName = (s) => (lang === "hi" && s.name_hi ? s.name_hi : t(s.name));

  useEffect(() => {
    fetch("http://localhost:5000/api/services")
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data) => {
        setServices(data);
        setMessage("");
      })
      .catch(() => setMessage("Could not load services"));
  }, []);

  function openService(service) {
    setMessage("");
    setSelected(service);
    setDocuments([]);
    setTicked([]);
    fetch(`http://localhost:5000/api/services/${service.id}/documents`)
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(setDocuments)
      .catch(() => setMessage("Could not load documents"));
  }

  function toggle(id) {
    setTicked(ticked.includes(id) ? ticked.filter((x) => x !== id) : [...ticked, id]);
  }

  function goTo(next) {
    setPage(next);
    setSelected(null);
  }

  const visible = services.filter((s) =>
    `${s.name} ${s.name_hi || translate("hi", s.name)}`.toLowerCase().includes(search.toLowerCase())
  );

  let content;
  if (page === "login" && !user) {
    content = (
      <div className={card}>
        <h2 className="mb-4 text-xl font-bold">{t("Log in")}</h2>
        <Login t={t} onLogin={(data) => { setUser(data); setPage("home"); }} />
      </div>
    );
  } else if (user?.role === "operator") {
    content = <Dashboard token={user.token} />;
  } else if (page === "requests" && user) {
    content = <MyRequests token={user.token} />;
  } else if (selected) {
    content = (
      <div className={card}>
        <button onClick={() => setSelected(null)} className="mb-3 font-semibold">← {t("Back")}</button>
        <h2 className="text-2xl font-bold">{serviceName(selected)}</h2>
        <p className="text-gray-600">{t(selected.description)}</p>
        <p className="my-2 text-lg font-bold">₹{selected.fee}</p>
        {documents.map((doc) => (
          <label key={doc.id} className="mb-2 flex items-center gap-3 rounded-xl bg-green-50 p-3">
            <input type="checkbox" className="size-5 accent-green-800" checked={ticked.includes(doc.id)} onChange={() => toggle(doc.id)} />
            {t(doc.name)}
          </label>
        ))}
        <p className="my-3 font-semibold text-amber-700">{t("Missing")}: {documents.length - ticked.length}</p>
        {user ? (
          <Book key={selected.id} serviceId={selected.id} token={user.token} t={t} />
        ) : (
          <button onClick={() => setPage("login")} className="w-full rounded-full bg-green-800 py-3 text-white">
            {t("Log in to book")}
          </button>
        )}
      </div>
    );
  } else {
    content = (
      <>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("Search a service")} aria-label={t("Search a service")} className="mb-4 w-full rounded-full bg-white px-5 py-3 shadow-md" />
        <div className="grid grid-cols-2 gap-3">
          {visible.map((s) => (
            <button key={s.id} onClick={() => openService(s)} className="min-h-32 rounded-3xl bg-white p-4 text-left shadow-md hover:bg-amber-100">
              <span className="block text-lg font-bold">{serviceName(s)}</span>
              <span className="mt-2 block font-semibold text-amber-700">₹{s.fee}</span>
            </button>
          ))}
        </div>
      </>
    );
  }

  return (
    <div className="min-h-screen bg-green-50 text-green-950">
      <main className="mx-auto max-w-md pb-24">
        <header className="rounded-b-3xl bg-green-800 p-6 text-white">
          <div className="flex items-center justify-between gap-2">
            <h1 className="text-2xl font-bold">SevaConnect</h1>
            <div className="flex gap-2">
              <button onClick={() => setLang(lang === "en" ? "hi" : "en")} className="rounded-full border border-white px-3 py-1">
                {lang === "en" ? "हिंदी" : "English"}
              </button>
              <button onClick={() => { if (user) { setUser(null); goTo("home"); } else setPage("login"); }} className="rounded-full bg-white px-3 py-1 text-green-900">
                {t(user ? "Log out" : "Log in")}
              </button>
            </div>
          </div>
          <p className="mt-3 text-lg">{t("Hello")}{user ? `, ${user.name}` : ""}! {t("What do you need?")}</p>
        </header>
        <div className="p-4">
          <p>{message}</p>
          {content}
        </div>
      </main>
      {user?.role !== "operator" && (
        <nav className="fixed inset-x-0 bottom-0 mx-auto flex max-w-md border-t bg-white font-semibold">
          <button onClick={() => goTo("home")} className="flex-1 py-4">🏠 {t("Home")}</button>
          <button onClick={() => goTo(user ? "requests" : "login")} className="flex-1 py-4">📋 {t("My requests")}</button>
        </nav>
      )}
    </div>
  );
}

export default App;