import { useEffect, useState } from "react";
import Reminder from "./Reminder.jsx";
import { translate } from "./lang.js";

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
// [badge colours, left edge colour]
const colors = {
  Booked: ["bg-indigo-100 text-[#383477]", "border-l-[#383477]"],
  "In progress": ["bg-amber-100 text-amber-800", "border-l-amber-400"],
  Completed: ["bg-emerald-100 text-emerald-800", "border-l-emerald-500"],
  Cancelled: ["bg-red-100 text-red-800", "border-l-red-400"],
};
const statusHindi = {
  All: "सभी",
  Booked: "बुक हो गया",
  "In progress": "काम जारी है",
  Completed: "पूरा हुआ",
  Cancelled: "रद्द",
};
const steps = [
  ["Booked", "Your appointment has been scheduled.", "आपका समय तय हो गया है।"],
  ["In progress", "The centre is working on your application.", "केंद्र आपके आवेदन पर काम कर रहा है।"],
  ["Completed", "Your application is complete.", "आपका काम पूरा हो गया है।"],
];
const filters = ["All", "Booked", "In progress", "Completed"];

// Stretches a background colour across the whole screen
const band = "[clip-path:inset(0_-100vmax)]";

// "14:00" becomes "2:00 PM"
function showTime(time) {
  const [h, m] = time.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

function Timeline({ status, lang }) {
  const say = (en, hi) => (lang === "hi" ? hi : en);
  if (status === "Cancelled") {
    return <p className="mt-3 text-red-700">{say("This application was cancelled.", "यह आवेदन रद्द कर दिया गया।")}</p>;
  }
  const current = steps.findIndex(([name]) => name === status);
  return (
    <ol className="mt-3 space-y-3 border-t border-slate-200 pt-3">
      {steps.map(([name, en, hi], i) => {
        const reached = i <= current;
        return (
          <li key={name} className="flex gap-3">
            <span className={`flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-bold ${reached ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-500"}`}>
              {reached ? "✓" : i + 1}
            </span>
            <div>
              <p className={`font-semibold ${reached ? "" : "text-[#77788A]"}`}>{say(name, statusHindi[name])}</p>
              <p className="text-sm text-[#77788A]">{reached ? say(en, hi) : say("Pending", "बाकी")}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function MyRequests({ token, lang }) {
  const [requests, setRequests] = useState([]);
  const [message, setMessage] = useState("Loading...");
  const [openId, setOpenId] = useState(null);
  const [filter, setFilter] = useState("All");
  const say = (en, hi) => (lang === "hi" ? hi : en);

  useEffect(() => {
    fetch("http://localhost:5000/api/appointments", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data) => {
        setRequests(data);
        setMessage(data.length ? "" : "No bookings yet");
      })
      .catch(() => setMessage("Could not load applications. Try logging in again."));
  }, [token]);

  const messageHindi = {
    "Loading...": "लोड हो रहा है...",
    "No bookings yet": "अभी कोई बुकिंग नहीं है",
    "Could not load applications. Try logging in again.": "आवेदन लोड नहीं हुए। दोबारा लॉग इन करें।",
  };
  const count = (status) => requests.filter((r) => r.status === status).length;
  const summary = [
    [say("Total", "कुल"), requests.length, "text-[#383477]"],
    [say("In progress", statusHindi["In progress"]), count("In progress"), "text-amber-600"],
    [say("Booked", statusHindi.Booked), count("Booked"), "text-[#514A9B]"],
  ];
  const shown = filter === "All" ? requests : requests.filter((r) => r.status === filter);
  const showDate = (date) =>
    lang === "hi"
      ? new Date(date).toLocaleDateString("hi-IN", { day: "numeric", month: "long", year: "numeric" })
      : date;

  return (
    <div className="mx-auto max-w-5xl">
      <section className={`${band} -mt-6 bg-[#ECEAFB] py-10 text-center shadow-[0_0_0_100vmax_#ECEAFB]`}>
        <h2 className="text-3xl font-bold">{say("My Applications", "मेरे आवेदन")}</h2>
        <p className="mb-6 text-[#77788A]">{say("Track and manage all your service applications.", "अपने सभी आवेदनों की स्थिति देखें।")}</p>

        <Reminder token={token} lang={lang} />

        <div className="mx-auto grid max-w-xl grid-cols-3 gap-3">
          {summary.map(([label, value, color]) => (
            <div key={label} className="rounded-2xl bg-white p-4 shadow-sm">
              <p className={`text-3xl font-bold ${color}`}>{value}</p>
              <p className="text-sm text-[#77788A]">{label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={`${band} bg-white py-10 shadow-[0_0_0_100vmax_#ffffff]`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-xl font-bold">{say("Your applications", "आपके आवेदन")}</h3>
          <div className="flex flex-wrap gap-2">
            {filters.map((f) => (
              <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)} className={`rounded-full px-4 py-1.5 text-sm font-semibold ${filter === f ? "bg-[#383477] text-white" : "bg-[#F4F4F8] hover:bg-indigo-100"}`}>
                {say(f, statusHindi[f])}
              </button>
            ))}
          </div>
        </div>

        {message && <p className="mt-4">{say(message, messageHindi[message])}</p>}
        {!message && shown.length === 0 && <p className="mt-4 text-[#77788A]">{say("Nothing here yet.", "यहाँ अभी कुछ नहीं है।")}</p>}

        <div className="mt-5 grid items-start gap-4 md:grid-cols-2">
          {shown.map((r) => {
            const [badge, edge] = colors[r.status] || colors.Booked;
            return (
              <div key={r.id} className={`rounded-xl border border-l-4 border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md ${edge}`}>
                <div className="flex items-start gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#F4F4F8] text-xl">{icons[r.name] || "📄"}</span>
                  <div className="flex-1">
                    <h4 className="font-bold">{translate(lang, r.name)}</h4>
                    <p className="text-xs text-[#77788A]">SC-{r.id}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${badge}`}>{say(r.status, statusHindi[r.status])}</span>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <p className="text-sm font-semibold">{showDate(r.date)} · {showTime(r.time)}</p>
                  <button onClick={() => setOpenId(openId === r.id ? null : r.id)} aria-expanded={openId === r.id} className="text-sm font-bold text-[#514A9B]">
                    {openId === r.id ? say("Hide details ↑", "विवरण छिपाएँ ↑") : say("View details →", "विवरण देखें →")}
                  </button>
                </div>
                {openId === r.id && <Timeline status={r.status} lang={lang} />}
              </div>
            );
          })}
        </div>
      </section>

      <section className={`${band} -mb-6 bg-[#FFF1DE] py-10 text-center shadow-[0_0_0_100vmax_#FFF1DE]`}>
        <h3 className="text-xl font-bold">{say("Need help with an application?", "आवेदन में मदद चाहिए?")}</h3>
        <p className="text-[#77788A]">{say("Call the centre between 10 AM and 7 PM.", "सुबह 10 से शाम 7 बजे के बीच केंद्र पर कॉल करें।")}</p>
        <a href="tel:9694439240" className="mt-4 inline-block rounded-xl bg-[#383477] px-6 py-3 font-semibold text-white">📞 9694439240</a>
      </section>
    </div>
  );
}

export default MyRequests;