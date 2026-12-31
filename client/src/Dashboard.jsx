import { useEffect, useState } from "react";

const api = "http://localhost:5000/api/operator/appointments";
const statuses = ["Booked", "In progress", "Completed", "Cancelled"];
const colors = {
  Booked: "bg-indigo-100 text-[#343477]",
  "In progress": "bg-amber-100 text-[#8a601a]",
  Completed: "bg-emerald-100 text-[#21865B]",
  Cancelled: "bg-red-100 text-red-800",
};
const box = "rounded-2xl border border-[#E6E6EA] bg-white";
const columns = "md:grid md:grid-cols-[70px_1fr_1.4fr_1.3fr_110px_80px] md:items-center md:gap-3";

function Badge({ status }) {
  return <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-bold ${colors[status]}`}>{status}</span>;
}

function Dashboard({ token }) {
  const [bookings, setBookings] = useState([]);
  const [message, setMessage] = useState("Loading...");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [openId, setOpenId] = useState(null);
  const [newStatus, setNewStatus] = useState("");

  useEffect(() => {
    fetch(api, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data) => {
        setBookings(data);
        setMessage("");
      })
      .catch(() => setMessage("Could not load bookings. Try logging in again."));
  }, [token]);

  function manage(booking) {
    setOpenId(booking.id);
    setNewStatus(booking.status);
    setMessage("");
    window.scrollTo(0, 0);
  }

  function updateStatus() {
    fetch(`${api}/${openId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status: newStatus }),
    })
      .then((res) => {
        if (!res.ok) throw new Error();
        setBookings((list) => list.map((b) => (b.id === openId ? { ...b, status: newStatus } : b)));
        setMessage("Status updated");
      })
      .catch(() => setMessage("Could not update status"));
  }

  const count = (status) => bookings.filter((b) => b.status === status).length;
  const shown = bookings.filter(
    (b) =>
      (filter === "All" || b.status === filter) &&
      `SC-${b.id} ${b.customer} ${b.service}`.toLowerCase().includes(search.toLowerCase())
  );
  const open = bookings.find((b) => b.id === openId);

  if (open) {
    return (
      <div className={`${box} mx-auto max-w-2xl p-6`}>
        <button onClick={() => { setOpenId(null); setMessage(""); }} className="mb-4 font-semibold text-[#514F9B]">← All applications</button>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm text-[#73788A]">Application SC-{open.id}</p>
            <h2 className="text-2xl font-extrabold">{open.service}</h2>
            <p>Applicant: {open.customer}</p>
          </div>
          <Badge status={open.status} />
        </div>

        <h3 className="mt-6 font-bold">Appointment</h3>
        <p>{open.date} · {open.time}</p>

        <label className="mt-6 block font-bold">
          Update application status
          <select value={newStatus} onChange={(e) => { setNewStatus(e.target.value); setMessage(""); }} className="mt-2 w-full rounded-xl border border-[#E6E6EA] p-3 font-normal">
            {statuses.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>

        {newStatus !== open.status && (
          <div className="mt-3 rounded-xl bg-amber-50 p-3">
            <p className="text-sm">Change status from <b>{open.status}</b> to <b>{newStatus}</b>?</p>
            <div className="mt-2 flex gap-2">
              <button onClick={updateStatus} className="rounded-full bg-[#514F9B] px-4 py-2 font-semibold text-white">Confirm update</button>
              <button onClick={() => setNewStatus(open.status)} className="rounded-full border border-[#E6E6EA] bg-white px-4 py-2 font-semibold">Keep current</button>
            </div>
          </div>
        )}
        {message && <p role="status" className="mt-3 font-semibold">{message}</p>}
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-extrabold">Operator Dashboard</h2>
      <p className="text-[#73788A]">Welcome back! Manage and process service applications.</p>

      <div className="my-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[["Total", bookings.length], ["Booked", count("Booked")], ["In progress", count("In progress")], ["Completed", count("Completed")]].map(([label, value]) => (
          <div key={label} className={`${box} p-4`}>
            <p className="text-3xl font-extrabold text-[#343477]">{value}</p>
            <p className="text-sm text-[#73788A]">{label}</p>
          </div>
        ))}
      </div>

      <div className="flex items-baseline justify-between">
        <h3 className="text-lg font-bold">All applications</h3>
        <p className="text-sm text-[#73788A]">{shown.length} records</p>
      </div>
      <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="🔍 Search by ID, name or service" aria-label="Search applications" className={`${box} mt-2 w-full px-4 py-3`} />
      <div className="my-3 flex flex-wrap gap-2">
        {["All", ...statuses].map((f) => (
          <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)} className={`rounded-full border px-3 py-1 text-sm font-semibold ${filter === f ? "border-[#343477] bg-[#343477] text-white" : "border-[#E6E6EA] bg-white"}`}>
            {f}
          </button>
        ))}
      </div>

      {message && <p className="mb-3">{message}</p>}

      <div className={`${box} overflow-hidden`}>
        <div className={`${columns} hidden bg-[#343477] px-4 py-3 text-sm font-bold text-white`}>
          <span>ID</span><span>Applicant</span><span>Service</span><span>Appointment</span><span>Status</span><span>Action</span>
        </div>
        {shown.map((b) => (
          <div key={b.id} className={`${columns} border-b border-[#E6E6EA] px-4 py-3 last:border-0 hover:bg-[#F7F7F4]`}>
            <p className="font-bold">SC-{b.id}</p>
            <p>{b.customer}</p>
            <p>{b.service}</p>
            <p className="text-sm">{b.date} · {b.time}</p>
            <div><Badge status={b.status} /></div>
            <button onClick={() => manage(b)} className="mt-2 font-bold text-[#514F9B] md:mt-0 md:text-left">Manage →</button>
          </div>
        ))}
        {!message && shown.length === 0 && <p className="p-4 text-[#73788A]">No applications found.</p>}
      </div>
    </div>
  );
}

export default Dashboard;