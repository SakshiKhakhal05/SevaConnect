import { useEffect, useState } from "react";

const api = "http://localhost:5000/api/operator/appointments";

function Dashboard({ token }) {
  const [bookings, setBookings] = useState([]);
  const [message, setMessage] = useState("Loading...");

  useEffect(() => {
    fetch(api, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => {
        if (!res.ok) throw new Error("Request failed");
        return res.json();
      })
      .then((data) => {
        setBookings(data);
        setMessage(data.length ? "" : "No bookings yet");
      })
      .catch(() => setMessage("Could not load bookings"));
  }, [token]);

  function changeStatus(id, status) {
    fetch(`${api}/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Update failed");
        setBookings(bookings.map((b) => (b.id === id ? { ...b, status } : b)));
        setMessage("");
      })
      .catch(() => setMessage("Could not update status"));
  }

  return (
    <div>
      <p>{message}</p>
      {bookings.map((b) => (
        <div key={b.id} className="mb-3 rounded-2xl border-2 border-green-900 bg-white p-4">
          <h2 className="font-bold">{b.customer}: {b.service}</h2>
          <p>SC-{b.id} · {b.date}, {b.time}</p>
          <select value={b.status} onChange={(e) => changeStatus(b.id, e.target.value)} className="mt-2 rounded border p-2">
            {["Booked", "In progress", "Completed", "Cancelled"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
      ))}
    </div>
  );
}

export default Dashboard;