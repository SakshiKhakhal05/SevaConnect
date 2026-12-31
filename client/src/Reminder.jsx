import { useEffect, useState } from "react";
import { translate } from "./lang.js";

const api = "http://localhost:5000/api";
const startOf = (r) => new Date(`${r.date} ${r.time} GMT+0530`);

function Reminder({ token, lang }) {
  const [next, setNext] = useState(null);
  const [documents, setDocuments] = useState([]);
  const say = (en, hi) => (lang === "hi" ? hi : en);

  useEffect(() => {
    async function load() {
      const res = await fetch(`${api}/appointments`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) return;
      const upcoming = (await res.json())
        .filter((r) => r.status === "Booked" && startOf(r) > new Date())
        .sort((a, b) => startOf(a) - startOf(b))[0];
      if (!upcoming) return;
      setNext(upcoming);

      const services = await (await fetch(`${api}/services`)).json();
      const service = services.find((s) => s.name === upcoming.name);
      if (service) {
        setDocuments(await (await fetch(`${api}/services/${service.id}/documents`)).json());
      }
    }
    load().catch(() => {});
  }, [token]);

  if (!next) return null;

  const start = startOf(next);
  const days = Math.round((new Date(start).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 86400000);
  const when = days === 0 ? say("Today", "आज") : days === 1 ? say("Tomorrow", "कल") : say(`In ${days} days`, `${days} दिन बाद`);

  const stamp = (d) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const calendar = "https://calendar.google.com/calendar/render?" + new URLSearchParams({
    action: "TEMPLATE",
    text: `SevaConnect: ${next.name}`,
    dates: `${stamp(start)}/${stamp(new Date(start.getTime() + 30 * 60000))}`,
    details: `Request SC-${next.id}. Carry: ${documents.map((d) => d.name).join(", ")}`,
    location: "Ganpati eMitra, Krishna Market, Sikar",
  });

  return (
    <div className="mb-6 overflow-hidden rounded-3xl bg-linear-to-br from-[#383477] to-[#6A5FC1] p-6 text-left text-white shadow-lg">
      <div className="flex flex-wrap items-center gap-4">
        <div className="rounded-2xl bg-[#F5B85D] px-5 py-3 text-center text-[#252442]">
          <p aria-hidden="true" className="text-2xl">🔔</p>
          <p className="text-lg font-bold">{when}</p>
        </div>
        <div className="flex-1">
          <p className="text-sm text-indigo-200">{say("Your next appointment", "आपकी अगली बुकिंग")}</p>
          <h3 className="text-2xl font-bold">{translate(lang, next.name)}</h3>
          <p>{next.date} · {next.time} · SC-{next.id}</p>
        </div>
        <a href={calendar} target="_blank" rel="noreferrer" className="rounded-xl bg-white px-4 py-3 font-semibold text-[#383477]">
          📅 {say("Add to Google Calendar", "Google Calendar में जोड़ें")}
        </a>
      </div>

      {documents.length > 0 && (
        <div className="mt-5 border-t border-white/20 pt-4">
          <p className="mb-2 text-sm font-semibold">{say("Don’t forget to carry", "साथ लाना न भूलें")}</p>
          <div className="flex flex-wrap gap-2">
            {documents.map((d) => (
              <span key={d.id} className="rounded-full bg-white/15 px-3 py-1 text-sm">✓ {translate(lang, d.name)}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default Reminder;