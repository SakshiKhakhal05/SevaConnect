import { useState } from "react";

// Confirm with the owner that this number is on WhatsApp
const phone = "9694439240";

function Enquiry({ say }) {
  const [need, setNeed] = useState("");
  const message = `Hello, I need help with: ${need.trim() || "a service not listed on SevaConnect"}`;
  const whatsapp = `https://wa.me/91${phone}?text=${encodeURIComponent(message)}`;

  return (
    <div className="mt-8 rounded-2xl bg-white p-6 text-center shadow-sm">
      <h3 className="text-xl font-bold">{say("Can’t find your service?", "आपकी सेवा नहीं मिली?")}</h3>
      <p className="text-[#77788A]">{say("The centre offers more services. Tell us what you need.", "केंद्र पर और भी सेवाएँ मिलती हैं। बताइए आपको क्या चाहिए।")}</p>
      <input value={need} onChange={(e) => setNeed(e.target.value)} maxLength={150} placeholder={say("Example: ration card correction", "जैसे: राशन कार्ड सुधार")} aria-label={say("Service you need", "आपको कौन सी सेवा चाहिए")} className="mx-auto mt-4 block w-full max-w-md rounded-xl border border-slate-200 px-4 py-3 focus:border-[#383477] focus:outline-none" />
      <div className="mt-4 flex flex-wrap justify-center gap-3 font-semibold">
        <a href={whatsapp} target="_blank" rel="noreferrer" className="rounded-xl bg-emerald-700 px-6 py-3 text-white">💬 {say("Ask on WhatsApp", "WhatsApp पर पूछें")}</a>
        <a href={`tel:${phone}`} className="rounded-xl bg-[#383477] px-6 py-3 text-white">📞 {say("Call the centre", "केंद्र पर कॉल करें")}</a>
      </div>
    </div>
  );
}

export default Enquiry;