import Enquiry from "./Enquiry.jsx";

// Confirm these details with the centre owner before going live
const centre = {
  name: "Ganpati eMitra, Sikar",
  address: "Shop 28, Krishna Market, near the flyover, Nawalgarh bus stand, Sikar",
  addressHi: "शॉप नं. 28, कृष्णा मार्केट, पुलिया के पास, नवलगढ़ बस स्टैंड, सीकर",
  phone: "9694439240",
};

const order = ["Certificates", "Identity", "Education", "Payments", "Travel and transport"];
const looks = {
  Certificates: ["📄", "bg-indigo-100"],
  Identity: ["🪪", "bg-orange-100"],
  Education: ["🎓", "bg-emerald-100"],
  Payments: ["💡", "bg-amber-100"],
  "Travel and transport": ["🚆", "bg-sky-100"],
};
const quickPicks = ["Residence certificate", "PAN card", "Bill payment"];
const reasons = [
  ["📄", "Know before you visit", "Check the required documents beforehand.", "आने से पहले जानें", "ज़रूरी दस्तावेज़ पहले ही जाँच लें।"],
  ["📅", "Book with convenience", "Choose an available appointment slot.", "आसानी से बुक करें", "खाली समय चुनकर बुक करें।"],
  ["📍", "Track your application", "Follow the status of your request.", "अपना आवेदन देखें", "अपने आवेदन की स्थिति जानें।"],
];
const faqs = [
  ["Do I need to upload documents?", "No. You only tick the ones you have.", "क्या दस्तावेज़ अपलोड करने होंगे?", "नहीं। आपके पास जो हैं, बस उन पर टिक करें।"],
  ["How do I check my booking?", "Log in and open My Applications.", "अपनी बुकिंग कैसे देखें?", "लॉग इन करके मेरे आवेदन खोलें।"],
  ["Is this a government website?", "No. It is a student prototype.", "क्या यह सरकारी वेबसाइट है?", "नहीं। यह एक छात्र प्रोटोटाइप है।"],
];
const box = "rounded-2xl border border-slate-100 bg-white shadow-sm";

// Stretches a background colour across the whole screen
const band = "py-12 [clip-path:inset(0_-100vmax)]";

function Home({ services, category, setCategory, openService, openRequests, say, t, serviceName, icon, categoryOf, categoryName, fee, applications }) {
  const found = [...new Set(services.map(categoryOf))];
  const categories = [...order.filter((c) => found.includes(c)), ...found.filter((c) => !order.includes(c))];
  const inCategory = (c) => services.filter((s) => categoryOf(s) === c);
  const countText = (n) => say(`${n} ${n === 1 ? "service" : "services"}`, `${n} सेवाएँ`);

  function toggle(c) {
    if (category === c) return setCategory("All");
    setCategory(c);
    setTimeout(() => document.getElementById(`panel-${c}`)?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 320);
  }

  return (
    <div>
      <section id="services" className={`${band} bg-[#ECEAFB] shadow-[0_0_0_100vmax_#ECEAFB]`}>
        <div className="text-center">
          <h2 className="text-3xl font-bold">{say("Explore services", "सेवाएँ देखें")}</h2>
          <p className="text-[#77788A]">{countText(services.length)} · {say("Choose a category", "श्रेणी चुनें")}</p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-sm">
            <span className="text-[#77788A]">{say("Quick picks:", "झटपट:")}</span>
            {services.filter((s) => quickPicks.includes(s.name)).map((s) => (
              <button key={s.id} onClick={() => openService(s)} className="rounded-full bg-white px-3 py-1 font-medium shadow-sm hover:text-[#383477]">
                {icon(s)} {serviceName(s)}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-5">
          {categories.map((c) => {
            const [categoryIcon, tint] = looks[c] || ["📁", "bg-slate-100"];
            const open = category === c;
            return (
              <button key={c} onClick={() => toggle(c)} aria-expanded={open} aria-controls={`panel-${c}`} className={`flex flex-col items-center rounded-2xl border bg-white p-4 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-md ${open ? "border-[#383477] ring-1 ring-[#383477]" : "border-transparent"}`}>
                <span className={`${tint} flex size-14 items-center justify-center rounded-2xl text-2xl`}>{categoryIcon}</span>
                <span className="mt-3 font-semibold leading-snug">{categoryName(c)}</span>
                <span className="text-sm text-[#77788A]">{countText(inCategory(c).length)}</span>
                <span aria-hidden="true" className={`text-xl text-[#383477] transition-transform ${open ? "rotate-90" : ""}`}>›</span>
              </button>
            );
          })}
        </div>

        {categories.map((c) => {
          const open = category === c;
          return (
            <div key={c} id={`panel-${c}`} inert={!open} className={`grid transition-all duration-300 motion-reduce:transition-none ${open ? "mt-5 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
              <div className="overflow-hidden">
                <div className="grid gap-3 md:grid-cols-2">
                  {inCategory(c).map((s) => (
                    <button key={s.id} onClick={() => openService(s)} className={`${box} group flex items-center gap-3 p-4 text-left hover:border-[#383477]`}>
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-xl">{icon(s)}</span>
                      <span className="flex-1">
                        <span className="block font-semibold">{serviceName(s)}</span>
                        <span className="block text-sm text-[#77788A]">{t(s.description)}</span>
                        <span className="block text-xs font-medium text-[#383477]">{fee(s)}</span>
                      </span>
                      <span aria-hidden="true" className="text-2xl text-[#77788A] transition group-hover:translate-x-1">›</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          );
        })}

        <Enquiry say={say} />
      </section>

      <section className={`${band} bg-white shadow-[0_0_0_100vmax_#ffffff]`}>
        <h2 className="mb-6 text-center text-3xl font-bold">{say("Why SevaConnect?", "SevaConnect क्यों?")}</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {reasons.map(([reasonIcon, title, text, titleHi, textHi]) => (
            <div key={title} className="rounded-2xl bg-[#F7F7FB] p-6 text-center">
              <span aria-hidden="true" className="mx-auto flex size-12 items-center justify-center rounded-xl bg-white text-xl shadow-sm">{reasonIcon}</span>
              <h3 className="mt-3 font-semibold">{say(title, titleHi)}</h3>
              <p className="mt-1 text-sm text-[#77788A]">{say(text, textHi)}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="contact" className={`${band} bg-[#FFF1DE] shadow-[0_0_0_100vmax_#FFF1DE]`}>
        <div className="grid gap-4 md:grid-cols-2">
          <div className={`${box} p-6`}>
            <h2 className="text-xl font-semibold">{say("Track your application", "अपना आवेदन देखें")}</h2>
            <p className="text-[#77788A]">{say("See the latest status of your bookings.", "अपनी बुकिंग की ताज़ा स्थिति देखें।")}</p>
            <button onClick={openRequests} className="mt-4 rounded-xl bg-[#383477] px-6 py-3 font-medium text-white">{applications}</button>
          </div>
          <div className="rounded-2xl bg-[#383477] p-6 text-white">
            <h2 className="text-xl font-semibold">{say("Visit the centre", "केंद्र पर आएँ")}: {centre.name}</h2>
            <p className="text-indigo-200">{say(centre.address, centre.addressHi)}</p>
            <p className="text-indigo-200">{say("10:00 AM to 7:00 PM", "सुबह 10 से शाम 7 बजे तक")}</p>
            <a href={`tel:${centre.phone}`} className="mt-4 inline-block rounded-xl bg-[#F5B85D] px-6 py-3 font-semibold text-[#252442]">📞 {centre.phone}</a>
          </div>
        </div>
      </section>

      <section className={`${band} -mb-14 bg-white shadow-[0_0_0_100vmax_#ffffff]`}>
        <div className="mx-auto max-w-3xl">
          <h2 className="mb-4 text-center text-2xl font-bold">{say("Need help?", "मदद चाहिए?")}</h2>
          {faqs.map(([q, a, qHi, aHi]) => (
            <details key={q} className="mb-2 rounded-xl bg-[#F7F7FB] p-4">
              <summary className="cursor-pointer font-medium">{say(q, qHi)}</summary>
              <p className="mt-2 text-[#77788A]">{say(a, aHi)}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}

export default Home;