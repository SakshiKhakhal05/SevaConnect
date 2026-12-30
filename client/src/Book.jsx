import { useState } from "react";

function Book({ serviceId, token, t }) {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("10:00");
  const [result, setResult] = useState("");

  function book() {
    fetch("http://localhost:5000/api/appointments", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ serviceId, date, time }),
    })
      .then((res) => res.json())
      .then((data) =>
        setResult(data.reference ? `Booked! ID:|${data.reference}` : data.error)
      )
      .catch(() => setResult("Server not reachable"));
  }

  return (
    <div className="mt-3 space-y-2">
      <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full rounded-xl border p-3" />
      <select value={time} onChange={(e) => setTime(e.target.value)} className="w-full rounded-xl border p-3">
        {["10:00", "11:00", "12:00", "14:00", "15:00"].map((slot) => (
          <option key={slot}>{slot}</option>
        ))}
      </select>
      <button onClick={book} className="w-full rounded-full bg-green-800 py-3 text-white">
        {t("Book appointment")}
      </button>
      <p className="font-semibold">{result.split("|").map(t).join(" ")}</p>
    </div>
  );
}

export default Book;