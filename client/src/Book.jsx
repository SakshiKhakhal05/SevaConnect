import { useEffect, useState } from "react";

const api = "http://localhost:5000/api";
const slots = ["10:00", "11:00", "12:00", "14:00", "15:00"];

// The next 7 days, starting tomorrow
const days = [1, 2, 3, 4, 5, 6, 7].map((n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d;
});
const toValue = (d) => d.toLocaleDateString("en-CA");

function Book({ serviceId, token, t, lang, onLogin }) {
  const [date, setDate] = useState(toValue(days[0]));
  const [time, setTime] = useState("");
  const [result, setResult] = useState("");
  const [taken, setTaken] = useState([]);
  const [service, setService] = useState(null);
  const say = (en, hi) => (lang === "hi" ? hi : en);
  const locale = lang === "hi" ? "hi-IN" : "en-IN";

  useEffect(() => {
    fetch(`${api}/services`)
      .then((res) => res.json())
      .then((list) => setService(list.find((s) => s.id === serviceId)))
      .catch(() => {});
  }, [serviceId]);

  useEffect(() => {
    let current = true;
    setTaken([]);
    fetch(`${api}/slots?date=${date}`)
      .then((res) => (res.ok ? res.json() : []))
      .then((list) => current && setTaken(list))
      .catch(() => {});
    return () => {
      current = false;
    };
  }, [date]);

  function book() {
    if (!token) return onLogin();
    fetch(`${api}/appointments`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ serviceId, date, time }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.reference || data.error === "Slot already taken") {
          setTaken((list) => [...list, time]);
          setTime("");
        }
        setResult(data.reference ? `Booked! ID:|${data.reference}` : data.error);
      })
      .catch(() => setResult("Server not reachable"));
  }

  const chosenDay = days.find((d) => toValue(d) === date);
  const summary = [
    [say("Service", "सेवा"), service && (lang === "hi" && service.name_hi ? service.name_hi : t(service.name))],
    [say("Date", "तारीख"), chosenDay.toLocaleDateString(locale, { weekday: "short", day: "numeric", month: "short" })],
    [say("Time", "समय"), time || say("Not selected", "चुना नहीं")],
    [say("Assistance fee", "सेवा शुल्क"), service?.fee == null ? say("Ask at centre", "केंद्र पर पूछें") : `₹${service.fee}`],
  ];

  return (
    <div className="mt-3 space-y-4">
      <div className="grid grid-cols-4 gap-2">
        {days.map((d) => {
          const value = toValue(d);
          const active = date === value;
          return (
            <button key={value} aria-pressed={active} onClick={() => { setDate(value); setTime(""); setResult(""); }} className={`rounded-xl border py-2 text-sm font-semibold ${active ? "border-[#363477] bg-[#363477] text-white" : "border-slate-200 bg-white hover:border-[#524E9C]"}`}>
              {d.toLocaleDateString(locale, { weekday: "short" })}
              <span className="block text-lg">{d.getDate()}</span>
              <span className={`block text-xs ${active ? "" : "invisible"}`}>✓</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-3 gap-2">
        {slots.map((slot) => {
          const full = taken.includes(slot);
          const active = time === slot;
          const style = full
            ? "border-slate-200 bg-slate-100 text-slate-400"
            : active
              ? "border-[#363477] bg-[#363477] text-white"
              : "border-slate-200 bg-white hover:border-[#524E9C]";
          return (
            <button key={slot} disabled={full} aria-pressed={active} onClick={() => { setTime(slot); setResult(""); }} className={`rounded-lg border py-1.5 ${style}`}>
              <span className={`block text-sm font-bold ${full ? "line-through" : ""}`}>{slot}</span>
              <span className="block text-xs">
                {full ? say("Full", "भरा") : active ? say("✓ Selected", "✓ चुना") : say("Available", "खाली")}
              </span>
            </button>
          );
        })}
      </div>

      <div className="rounded-xl border border-slate-200 p-3 text-sm">
        <p className="mb-2 font-bold">{say("Appointment summary", "बुकिंग का सार")}</p>
        {summary.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-3 py-0.5">
            <span className="text-[#73788A]">{label}</span>
            <span className="text-right font-semibold">{value}</span>
          </div>
        ))}
      </div>

      <button onClick={book} disabled={!time} className="w-full rounded-full bg-[#363477] py-3 font-semibold text-white hover:bg-[#524E9C] disabled:bg-slate-200 disabled:text-slate-500">
        {token ? t("Book appointment") : t("Log in to book")}
      </button>
      {!token && <p className="text-center text-sm text-[#73788A]">{say("Login required to confirm", "पक्का करने के लिए लॉग इन ज़रूरी है")}</p>}
      <p role="status" className="text-center font-semibold">{result.split("|").map(t).join(" ")}</p>
    </div>
  );
}

export default Book;