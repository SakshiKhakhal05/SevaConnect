// Confirm with the owner that this number is on WhatsApp
const phone = "9694439240";

function Header({ lang, setLang, user, page = "home", goTo, logInOrOut, isHome, search, setSearch, services, openService, serviceName, icon }) {
  const say = (en, hi) => (lang === "hi" ? hi : en);
  const isOperator = user?.role === "operator";
  const query = search.trim();
  const matches = services.filter((s) =>
    `${s.name} ${s.name_hi || ""}`.toLowerCase().includes(query.toLowerCase())
  );
  const whatsapp = `https://wa.me/91${phone}?text=${encodeURIComponent(`Hello, do you provide this service: ${query}?`)}`;
  const openRequests = () => goTo(user ? "requests" : "login");

  // Go to Home, then scroll to a section
  function scrollToSection(id) {
    goTo("home");
    setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), 50);
  }

  const menu = [
    [say("Home", "होम"), () => goTo("home"), page === "home"],
    [say("Services", "सेवाएँ"), () => scrollToSection("services"), false],
    [say("My Applications", "मेरे आवेदन"), openRequests, page === "requests"],
    [say("Contact", "संपर्क"), () => scrollToSection("contact"), false],
  ];

  return (
    <header>
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-3">
          <button onClick={() => goTo("home")} className="flex items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-xl bg-linear-to-br from-orange-400 to-pink-500 text-lg font-bold text-white">S</span>
            <span className="text-xl font-bold text-[#383477]">Seva<span className="text-orange-500">Connect</span></span>
          </button>

          {!isOperator && (
            <nav className="hidden gap-2 lg:flex">
              {menu.map(([label, action, active]) => (
                <button key={label} onClick={action} aria-current={active ? "page" : undefined} className={`rounded-full px-4 py-2 text-sm font-semibold ${active ? "bg-[#383477] text-white" : "text-[#252442] hover:bg-indigo-50"}`}>
                  {label}
                </button>
              ))}
            </nav>
          )}

          <div className="flex gap-2 text-sm font-semibold">
            <button onClick={() => setLang(lang === "en" ? "hi" : "en")} className="rounded-lg border border-slate-200 px-3 py-2">{say("हिंदी", "English")}</button>
            <button onClick={logInOrOut} className="rounded-lg bg-[#383477] px-4 py-2 text-white">{user ? say("Log out", "लॉग आउट") : say("Log in", "लॉग इन")}</button>
          </div>
        </div>
      </div>

      {isHome && (
        <div className="mx-auto max-w-2xl px-5 pt-16 pb-8 text-center text-[#252442]">
          <h1 className="text-4xl font-bold leading-tight md:text-6xl">
            {say("Government services, ", "सरकारी सेवाएँ, ")}
            <span className="text-[#383477]">{say("made simpler.", "अब आसान।")}</span>
          </h1>
          <p className="mt-4 text-lg text-[#77788A]">{say("Check your documents and book your visit.", "दस्तावेज़ जाँचें और समय बुक करें।")}</p>

          <div className="relative mt-8 text-left">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="pointer-events-none absolute left-4 top-[18px] size-5 text-[#77788A]">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={say("Search a service", "सेवा खोजें")} aria-label={say("Search a service", "सेवा खोजें")} className="h-14 w-full rounded-xl border border-slate-200 bg-white pr-5 pl-12 shadow-sm focus:border-[#383477] focus:outline-none" />

            {query && (
              <div className="absolute z-10 mt-2 max-h-72 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl">
                {matches.map((s) => (
                  <button key={s.id} onClick={() => openService(s)} className="block w-full px-5 py-3 text-left hover:bg-indigo-50">{icon(s)} {serviceName(s)}</button>
                ))}

                {services.length > 0 && matches.length === 0 && (
                  <div className="p-5 text-center">
                    <p className="font-semibold">{say(`“${query}” isn’t listed here.`, `“${query}” यहाँ सूची में नहीं है।`)}</p>
                    <p className="text-sm text-[#77788A]">{say("Ask the centre if they provide it.", "केंद्र से पूछें कि यह सेवा मिलती है या नहीं।")}</p>
                    <div className="mt-3 flex flex-wrap justify-center gap-2 text-sm font-semibold">
                      <a href={whatsapp} target="_blank" rel="noreferrer" className="rounded-xl bg-emerald-700 px-4 py-2 text-white">💬 {say("Ask on WhatsApp", "WhatsApp पर पूछें")}</a>
                      <a href={`tel:${phone}`} className="rounded-xl bg-[#383477] px-4 py-2 text-white">📞 {say("Call", "कॉल करें")}</a>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3 font-semibold">
            <button onClick={() => scrollToSection("services")} className="rounded-xl bg-[#383477] px-6 py-3 text-white hover:bg-[#514A9B]">{say("Explore services", "सेवाएँ देखें")}</button>
            <button onClick={openRequests} className="rounded-xl border border-slate-300 bg-white px-6 py-3 hover:border-[#383477]">{say("Track application", "आवेदन देखें")}</button>
          </div>
        </div>
      )}
    </header>
  );
}

export default Header;