// Same centre details as in Home.jsx: change both together
const phone = "9694439240";

function Footer({ say, goTo, openRequests, logInOrOut, user, services, openService, serviceName }) {
  const isOperator = user?.role === "operator";
  const link = "block py-1 text-left text-indigo-200 hover:text-white";

  function scrollToSection(id) {
    goTo("home");
    setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), 50);
  }

  return (
    <footer className="mt-8 bg-[#252442] text-sm text-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-2xl font-black">Seva<span className="text-[#F5B85D]">Connect</span></p>
          <p className="mt-1 text-indigo-200">{say("Your Services, Simplified.", "आपकी सेवाएँ, आसान।")}</p>
        </div>

        <div>
          <h2 className="mb-2 font-bold">{say("Quick links", "लिंक")}</h2>
          {!isOperator && (
            <>
              <button onClick={() => goTo("home")} className={link}>{say("Home", "होम")}</button>
              <button onClick={() => scrollToSection("services")} className={link}>{say("Services", "सेवाएँ")}</button>
              <button onClick={openRequests} className={link}>{say("My Applications", "मेरे आवेदन")}</button>
            </>
          )}
          <button onClick={logInOrOut} className={link}>{user ? say("Log out", "लॉग आउट") : say("Log in", "लॉग इन")}</button>
        </div>

        <div>
          <h2 className="mb-2 font-bold">{say("Available services", "उपलब्ध सेवाएँ")}</h2>
          {services.slice(0, 5).map((s) =>
            isOperator ? (
              <p key={s.id} className="py-1 text-indigo-200">{serviceName(s)}</p>
            ) : (
              <button key={s.id} onClick={() => openService(s)} className={link}>{serviceName(s)}</button>
            )
          )}
        </div>

        <div>
          <h2 className="mb-2 font-bold">{say("Contact", "संपर्क")}</h2>
          <p className="text-indigo-200">Ganpati eMitra, Sikar</p>
          <p className="text-indigo-200">{say("Krishna Market, Nawalgarh bus stand", "कृष्णा मार्केट, नवलगढ़ बस स्टैंड")}</p>
          <p className="text-indigo-200">{say("10 AM to 7 PM", "सुबह 10 से शाम 7 बजे तक")}</p>
          <a href={`tel:${phone}`} className="mt-1 inline-block font-bold text-[#F5B85D]">📞 {phone}</a>
        </div>
      </div>

      <p className="border-t border-white/10 px-5 py-4 text-center text-xs text-indigo-200">
        {say("Student prototype · Not an official government website · Confirm fees and documents with the centre", "छात्र प्रोटोटाइप · सरकारी वेबसाइट नहीं · शुल्क और दस्तावेज़ केंद्र से पक्का करें")}
      </p>
    </footer>
  );
}

export default Footer;