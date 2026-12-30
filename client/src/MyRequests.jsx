import { useEffect, useState } from "react";

function MyRequests({ token }) {
  const [requests, setRequests] = useState([]);
  const [message, setMessage] = useState("Loading...");

  useEffect(() => {
    fetch("http://localhost:5000/api/appointments", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error("Request failed");
        return res.json();
      })
      .then((data) => {
        setRequests(data);
        setMessage(data.length ? "" : "No bookings yet");
      })
      .catch(() => setMessage("Could not load requests"));
  }, [token]);

  return (
    <div>
      <p>{message}</p>
      {requests.map((r) => (
        <div key={r.id} className="mb-3 rounded-2xl border-2 border-green-900 bg-white p-4">
          <h2 className="font-bold">{r.name}</h2>
          <p>SC-{r.id} · {r.date}, {r.time}</p>
          <span className="rounded-full bg-yellow-200 px-3 py-1 text-sm">{r.status}</span>
        </div>
      ))}
    </div>
  );
}

export default MyRequests;