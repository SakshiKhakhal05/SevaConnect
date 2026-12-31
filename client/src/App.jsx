import { useEffect, useState } from "react";
import Header from "./Header.jsx";
import Home from "./Home.jsx";
import Login from "./Login.jsx";
import Book from "./Book.jsx";
import MyRequests from "./MyRequests.jsx";
import Dashboard from "./Dashboard.jsx";
import { translate } from "./lang.js";

const card = "rounded-2xl border border-slate-200 bg-white p-6 shadow-sm";
const fallbackCategory = { "Exam form": "Education", "Bill payment": "Payments" };
const categoryHindi = {
  Certificates: "प्रमाण पत्र",
  Identity: "पहचान",
  "Travel and transport": "यात्रा और वाहन",
  Education: "शिक्षा",
  Payments: "भुगतान",
  Other: "अन्य",
};
const icons = {
  "Residence certificate": "🏠",
  "Income certificate": "💰",
  "Caste certificate": "📜",
  "EWS certificate": "📄",
  "Marriage registration": "💍",
  "PAN card": "💳",
  "Aadhaar update": "🪪",
  "Jan Aadhaar": "👨‍👩‍👧",
  "Passport application": "🛂",
  "Learner driving licence": "🚗",
  "Exam form": "📝",
  "Bill payment": "💡",
};

function App() {
  const [services, setServices] = useState([]);
  const [message, setMessage] = useState("Loading...");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [selected, setSelected] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [ticked, setTicked] = useState([]);
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("user")));
  const [page, setPage] = useState("home");
  const [lang, setLang] = useState("en");

  const t = (text) => translate(lang, text);
  const say = (en, hi) => (lang === "hi" ? hi : en);
  const serviceName = (s) => (lang === "hi" && s.name_hi ? s.name_hi : t(s.name));
  const icon = (s) => icons[s.name] || "📄";
  const categoryOf = (s) => s.category || fallbackCategory[s.name] || "Other";
  const categoryName = (c) => say(c, categoryHindi[c] || c);
  const fee = (s) =>
    s.fee == null ? say("Fee varies by centre", "शुल्क केंद्र के अनुसार") : `₹${s.fee} ${say("assistance fee", "सेवा शुल्क")}`;
  const applications = say("My Applications", "मेरे आवेदन");

  useEffect(() => {
    if (user) localStorage.setItem("user", JSON.stringify(user));
    else localStorage.removeItem("user");
  }, [user]);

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
    setSearch("");
    setSelected(service);
    setDocuments([]);
    setTicked([]);
    window.scrollTo(0, 0);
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
    setSearch("");
    window.scrollTo(0, 0);
  }

  function logInOrOut() {
    if (user) {
      setUser(null);
      goTo("home");
    } else goTo("login");
  }

  const isOperator = user?.role === "operator";
  const isHome = !selected && page === "home" && !isOperator;
  const openRequests = () => goTo(user ? "requests" : "login");
  const tab = (active) =>
    `flex flex-1 flex-col items-center gap-0.5 rounded-lg py-1.5 text-xs font-semibold md:flex-row md:justify-center md:gap-2 md:text-sm ${active ? "bg-indigo-100 text-[#383477]" : "text-[#77788A] hover:bg-slate-100"}`;

  let content;
  if (page === "login" && !user) {
    content = (
      <div className={`${card} mx-auto max-w-md`}>
        <Login t={t} onLogin={(data) => { setUser(data); setPage("home"); }} />
      </div>
    );
  } else if (isOperator) {
    content = <Dashboard token={user.token} />;
  } else if (page === "requests" && user) {
    content = <MyRequests token={user.token} lang={lang} />;
  } else if (selected) {
    const ready = ticked.length;
    const total = documents.length;
    content = (
      <div className={`${card} mx-auto max-w-4xl`}>
        <button onClick={() => setSelected(null)} className="mb-4 font-semibold text-[#514A9B]">← {say("All services", "सभी सेवाएँ")}</button>

        <div className="mb-5 flex items-start gap-4 border-b border-slate-200 pb-4">
          <span className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-3xl">{icon(selected)}</span>
          <div>
            <p className="text-xs font-semibold text-[#514A9B]">{categoryName(categoryOf(selected))}</p>
            <h2 className="text-2xl font-extrabold leading-tight">{serviceName(selected)}</h2>
            <p className="text-sm text-[#77788A]">{t(selected.description)}</p>
            <p className="mt-1 flex flex-wrap items-baseline gap-x-3">
              <span className="font-bold">{fee(selected)}</span>
              <span className="text-xs text-[#77788A]">ⓘ {say("Government fee may vary. Confirm at the centre.", "सरकारी शुल्क बदल सकता है। केंद्र पर पुष्टि करें।")}</span>
            </p>
          </div>
        </div>

        <div className="grid items-start gap-6 md:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 p-4">
            <h3 className="font-bold">{say("Required documents", "ज़रूरी दस्तावेज़")}</h3>
            {total > 0 ? (
              <>
                <p className="text-sm text-[#77788A]">{say(`${ready} of ${total} ready`, `${total} में से ${ready} तैयार`)}</p>
                <div className="my-3 h-2 rounded-full bg-slate-200">
                  <div className="h-2 rounded-full bg-emerald-500 transition-all" style={{ width: `${(ready / total) * 100}%` }} />
                </div>
                {documents.map((doc) => {
                  const done = ticked.includes(doc.id);
                  return (
                    <label key={doc.id} className={`mb-2 flex cursor-pointer items-center gap-3 rounded-xl border p-3 ${done ? "border-emerald-400 bg-emerald-50" : "border-slate-200 bg-white hover:border-[#514A9B]"}`}>
                      <input type="checkbox" className="size-5 accent-emerald-600" checked={done} onChange={() => toggle(doc.id)} />
                      <span className="flex-1 font-semibold">{t(doc.name)}</span>
                      <span className={`text-xs font-bold ${done ? "text-emerald-700" : "text-orange-600"}`}>
                        {done ? say("✓ Ready", "✓ तैयार") : say("Pending", "बाकी")}
                      </span>
                    </label>
                  );
                })}
              </>
            ) : (
              <p className="text-sm text-[#77788A]">{say("Ask the centre for the document list.", "दस्तावेज़ों की सूची केंद्र से पूछें।")}</p>
            )}
            <p className="mt-3 text-xs text-[#77788A]">
              {say("This list may change. Please confirm before visiting.", "यह सूची बदल सकती है। आने से पहले पुष्टि करें।")}
            </p>
            {selected.source_url && (
              <a href={selected.source_url} target="_blank" rel="noreferrer" className="text-sm font-bold text-[#514A9B] underline">
                {say("Check on official website ↗", "सरकारी वेबसाइट पर देखें ↗")}
              </a>
            )}
          </section>
          <section className="rounded-2xl border border-slate-200 p-4">
            <h3 className="font-bold">{say("Choose a slot", "समय चुनें")}</h3>
            <p className="text-sm text-[#77788A]">{say("Select your preferred date and time.", "अपनी पसंद की तारीख और समय चुनें।")}</p>
            <Book key={selected.id} serviceId={selected.id} token={user?.token} t={t} lang={lang} onLogin={() => setPage("login")} />
          </section>
        </div>
      </div>
    );
  } else {
    content = (
      <Home
        services={services}
        category={category}
        setCategory={setCategory}
        openService={openService}
        openRequests={openRequests}
        say={say}
        t={t}
        serviceName={serviceName}
        icon={icon}
        categoryOf={categoryOf}
        categoryName={categoryName}
        fee={fee}
        applications={applications}
      />
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F7F4] pb-20 text-[#252442] lg:pb-0">
      <Header
        lang={lang}
        setLang={setLang}
        user={user}
        page={page}
        goTo={goTo}
        logInOrOut={logInOrOut}
        isHome={isHome}
        search={search}
        setSearch={setSearch}
        services={services}
        openService={openService}
        serviceName={serviceName}
        icon={icon}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-6">
        {message && <p className="mb-3">{message}</p>}
        {content}
      </main>

      <p className="px-5 py-4 text-center text-xs text-[#77788A]">
        {say("Student prototype · Not a government website · Confirm fees and documents with the centre", "छात्र प्रोटोटाइप · सरकारी वेबसाइट नहीं · शुल्क और दस्तावेज़ केंद्र से पक्का करें")}
      </p>

      <nav className="fixed inset-x-0 bottom-0 border-t border-slate-200 bg-white lg:hidden">
        <div className="mx-auto flex max-w-2xl gap-2 px-3 py-2">
          {!isOperator && (
            <>
              <button onClick={() => goTo("home")} className={tab(page === "home")}><span className="text-lg">🏠</span>{t("Home")}</button>
              <button onClick={openRequests} className={tab(page === "requests")}><span className="text-lg">📋</span>{applications}</button>
            </>
          )}
          <button onClick={() => setLang(lang === "en" ? "hi" : "en")} className={tab(false)}><span className="text-lg">🌐</span>{say("हिंदी", "English")}</button>
          <button onClick={logInOrOut} className={tab(page === "login" && !user)}><span className="text-lg">👤</span>{t(user ? "Log out" : "Log in")}</button>
        </div>
      </nav>
    </div>
  );
}

export default App;