import { useEffect, useState } from "react";
import Header from "./Header.jsx";
import Home from "./Home.jsx";
import Footer from "./Footer.jsx";
import Login from "./Login.jsx";
import ServiceDetail from "./ServiceDetail.jsx";
import MyRequests from "./MyRequests.jsx";
import OperatorPanel from "./OperatorPanel.jsx";
import { translate } from "./lang.js";

const fallbackCategory = { "Exam form": "Education", "Bill payment": "Payments" };
const categoryHindi = {
  Certificates: "प्रमाण पत्र",
  Identity: "पहचान",
  "Travel and transport": "यात्रा और वाहन",
  Education: "शिक्षा",
  Payments: "भुगतान",
  Other: "अन्य",
};
// Used when the operator has not picked an icon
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
  const icon = (s) => s.icon || icons[s.name] || "📄";
  const categoryOf = (s) => s.category || fallbackCategory[s.name] || "Other";
  const categoryName = (c) => say(c, categoryHindi[c] || c);
  const fee = (s) =>
    s.fee == null ? say("Fee varies by centre", "शुल्क केंद्र के अनुसार") : `₹${s.fee} ${say("assistance fee", "सेवा शुल्क")}`;
  const applications = say("My Applications", "मेरे आवेदन");

  useEffect(() => {
    if (user) localStorage.setItem("user", JSON.stringify(user));
    else localStorage.removeItem("user");
  }, [user]);

  // Reload the services whenever the page or user changes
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
  }, [page, user]);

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
      <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <Login t={t} onLogin={(data) => { setUser(data); setPage("home"); }} />
      </div>
    );
  } else if (isOperator) {
    content = <OperatorPanel token={user.token} />;
  } else if (page === "requests" && user) {
    content = <MyRequests token={user.token} lang={lang} />;
  } else if (selected) {
    content = (
      <ServiceDetail
        service={selected}
        documents={documents}
        ticked={ticked}
        toggle={toggle}
        onBack={() => setSelected(null)}
        onLogin={() => setPage("login")}
        token={user?.token}
        t={t}
        lang={lang}
        say={say}
        serviceName={serviceName(selected)}
        icon={icon(selected)}
        categoryName={categoryName(categoryOf(selected))}
        fee={fee(selected)}
      />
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

      <Footer
        say={say}
        goTo={goTo}
        openRequests={openRequests}
        logInOrOut={logInOrOut}
        user={user}
        services={services}
        openService={openService}
        serviceName={serviceName}
      />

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