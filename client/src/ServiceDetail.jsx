import Book from "./Book.jsx";

// Stretches a background colour across the whole screen
const band = "py-10 [clip-path:inset(0_-100vmax)]";

function ServiceDetail({ service, documents, ticked, toggle, onBack, onLogin, token, t, lang, say, serviceName, icon, categoryName, fee }) {
  const ready = ticked.length;
  const total = documents.length;
  const percent = total ? Math.round((ready / total) * 100) : 0;

  return (
    <div className="mx-auto max-w-5xl">
      <section className={`${band} -mt-6 bg-[#ECEAFB] shadow-[0_0_0_100vmax_#ECEAFB]`}>
        <button onClick={onBack} className="mb-4 font-semibold text-[#514A9B]">← {say("All services", "सभी सेवाएँ")}</button>
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex size-20 shrink-0 items-center justify-center rounded-2xl bg-white text-4xl shadow-sm">{icon}</span>
          <div className="flex-1">
            <p className="text-sm font-semibold text-[#514A9B]">{categoryName}</p>
            <h2 className="text-3xl font-bold">{serviceName}</h2>
            <p className="text-[#77788A]">{t(service.description)}</p>
          </div>
          <div className="rounded-2xl bg-white px-5 py-3 shadow-sm">
            <p className="text-lg font-bold text-[#383477]">{fee}</p>
            <p className="text-xs text-[#77788A]">{say("Government fee may vary.", "सरकारी शुल्क बदल सकता है।")}</p>
          </div>
        </div>
      </section>

      <section className={`${band} bg-white shadow-[0_0_0_100vmax_#ffffff]`}>
        <div className="grid items-start gap-6 md:grid-cols-2">
          <div className="rounded-2xl bg-[#F7F7FB] p-5">
            <h3 className="text-lg font-bold">{say("Required documents", "ज़रूरी दस्तावेज़")}</h3>
            {total > 0 ? (
              <>
                <p className="text-sm text-[#77788A]">
                  {say(`${ready} of ${total} ready`, `${total} में से ${ready} तैयार`)} · <b>{percent}%</b>
                </p>
                <div className="my-3 h-2 rounded-full bg-slate-200">
                  <div className="h-2 rounded-full bg-emerald-500 transition-all" style={{ width: `${percent}%` }} />
                </div>

                {documents.map((doc) => {
                  const done = ticked.includes(doc.id);
                  const why = lang === "hi" ? doc.why_hi || doc.why : doc.why;
                  const how = lang === "hi" ? doc.how_to_get_hi || doc.how_to_get : doc.how_to_get;
                  return (
                    <div key={doc.id} className={`mb-2 rounded-xl border p-3 ${done ? "border-emerald-400 bg-emerald-50" : "border-transparent bg-white shadow-sm"}`}>
                      <label className="flex cursor-pointer items-center gap-3">
                        <input type="checkbox" className="size-5 accent-emerald-600" checked={done} onChange={() => toggle(doc.id)} />
                        <span className="flex-1 font-semibold">{t(doc.name)}</span>
                        <span className={`text-xs font-bold ${done ? "text-emerald-700" : "text-orange-600"}`}>
                          {done ? say("✓ Ready", "✓ तैयार") : say("Pending", "बाकी")}
                        </span>
                      </label>
                      {(why || how) && (
                        <details className="mt-1 pl-8 text-sm">
                          <summary className="cursor-pointer font-medium text-[#514A9B]">{say("Why and where to get it", "क्यों चाहिए और कहाँ से मिलेगा")}</summary>
                          {why && <p className="mt-1"><b>{say("Why: ", "क्यों: ")}</b>{why}</p>}
                          {how && <p><b>{say("Where: ", "कहाँ से: ")}</b>{how}</p>}
                        </details>
                      )}
                    </div>
                  );
                })}

                {percent === 100 && (
                  <p className="mt-2 font-semibold text-emerald-700">{say("All documents ticked. You can book your visit.", "सभी दस्तावेज़ तैयार हैं। अब समय बुक करें।")}</p>
                )}
              </>
            ) : (
              <p className="text-sm text-[#77788A]">{say("Ask the centre for the document list.", "दस्तावेज़ों की सूची केंद्र से पूछें।")}</p>
            )}
            <p className="mt-3 text-xs text-[#77788A]">{say("This list may change. Please confirm before visiting.", "यह सूची बदल सकती है। आने से पहले पुष्टि करें।")}</p>
            {service.source_url && (
              <a href={service.source_url} target="_blank" rel="noreferrer" className="text-sm font-bold text-[#514A9B] underline">
                {say("Check on official website ↗", "सरकारी वेबसाइट पर देखें ↗")}
              </a>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 p-5 shadow-sm">
            <h3 className="text-lg font-bold">{say("Choose a slot", "समय चुनें")}</h3>
            <p className="text-sm text-[#77788A]">{say("Select your preferred date and time.", "अपनी पसंद की तारीख और समय चुनें।")}</p>
            <Book key={service.id} serviceId={service.id} token={token} t={t} lang={lang} onLogin={onLogin} />
          </div>
        </div>
      </section>

      <section className={`${band} -mb-14 bg-[#FFF1DE] text-center shadow-[0_0_0_100vmax_#FFF1DE]`}>
        <h3 className="text-xl font-bold">{say("Before you visit", "आने से पहले")}</h3>
        <p className="text-[#77788A]">{say("Carry your original documents. Not sure about one? Call the centre.", "असली दस्तावेज़ साथ लाएँ। कोई शंका हो तो केंद्र पर कॉल करें।")}</p>
        <a href="tel:9694439240" className="mt-4 inline-block rounded-xl bg-[#383477] px-6 py-3 font-semibold text-white">📞 9694439240</a>
      </section>
    </div>
  );
}

export default ServiceDetail;