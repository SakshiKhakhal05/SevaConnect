import { useEffect, useState } from "react";

const api = "http://localhost:5000/api/operator/appointments";
const statuses = ["Booked", "In progress", "Completed", "Cancelled"];
const colors = {
  Booked: "bg-indigo-100 text-[#383477]",
  "In progress": "bg-amber-100 text-amber-800",
  Completed: "bg-emerald-100 text-emerald-800",
  Cancelled: "bg-red-100 text-red-800",
};
const box = "rounded-2xl border border-slate-200 bg-white";
const columns = "md:grid md:grid-cols-[70px_1fr_1.4fr_1.3fr_110px_100px] md:items-center md:gap-3";
// Stretches a background colour across the whole screen
const band = "py-10 [clip-path:inset(0_-100vmax)]";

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
  const today = bookings.filter(
    (b) => b.status !== "Cancelled" && new Date(b.date).toDateString() === new Date().toDateString()
  );
  const open = bookings.find((b) => b.id === openId);

  if (open) {
    return (
      <div className="mx-auto max-w-2xl">
        <section className={`${band} -mt-6 bg-[#ECEAFB] shadow-[0_0_0_100vmax_#ECEAFB]`}>
          <button onClick={() => { setOpenId(null); setMessage(""); }} className="mb-4 font-semibold text-[#514A9B]">← All applications</button>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm text-[#77788A]">Application SC-{open.id}</p>
              <h2 className="text-3xl font-bold">{open.service}</h2>
              <p>Applicant: {open.customer}</p>
            </div>
            <Badge status={open.status} />
          </div>
        </section>

        <section className={`${band} -mb-14 min-h-80 bg-white shadow-[0_0_0_100vmax_#ffffff]`}>
          <h3 className="font-bold">Appointment</h3>
          <p>{open.date} · {open.time}</p>

          <label className="mt-6 block font-bold">
            Update application status
            <select value={newStatus} onChange={(e) => { setNewStatus(e.target.value); setMessage(""); }} className={`${box} mt-2 w-full p-3 font-normal`}>
              {statuses.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>

          {newStatus !== open.status && (
            <div className="mt-3 rounded-xl bg-[#FFF1DE] p-4">
              <p className="text-sm">Change status from <b>{open.status}</b> to <b>{newStatus}</b>?</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button onClick={updateStatus} className="rounded-xl bg-[#383477] px-4 py-2 font-semibold text-white">Confirm update</button>
                <button onClick={() => setNewStatus(open.status)} className={`${box} px-4 py-2 font-semibold`}>Keep current</button>
              </div>
            </div>
          )}
          {message && <p role="status" className="mt-3 font-semibold">{message}</p>}
        </section>
      </div>
    );
  }

  return (
    <div>
      <section className={`${band} -mt-6 bg-[#ECEAFB] shadow-[0_0_0_100vmax_#ECEAFB]`}>
        <div className="text-center">
          <h2 className="text-3xl font-bold">Operator Dashboard</h2>
          <p className="text-[#77788A]">Welcome back! Manage and process service applications.</p>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[["Total", bookings.length, "text-[#383477]"], ["Booked", count("Booked"), "text-[#514A9B]"], ["In progress", count("In progress"), "text-amber-600"], ["Completed", count("Completed"), "text-emerald-600"]].map(([label, value, color]) => (
            <div key={label} className="rounded-2xl bg-white p-4 text-center shadow-sm">
              <p className={`text-3xl font-bold ${color}`}>{value}</p>
              <p className="text-sm text-[#77788A]">{label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={`${band} bg-white shadow-[0_0_0_100vmax_#ffffff]`}>
        <div className="flex items-baseline justify-between">
          <h3 className="text-xl font-bold">All applications</h3>
          <p className="text-sm text-[#77788A]">{shown.length} records</p>
        </div>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="🔍 Search by ID, name or service" aria-label="Search applications" className={`${box} mt-3 w-full px-4 py-3`} />
        <div className="my-4 flex flex-wrap gap-2">
          {["All", ...statuses].map((f) => (
            <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)} className={`rounded-full px-4 py-1.5 text-sm font-semibold ${filter === f ? "bg-[#383477] text-white" : "bg-[#F4F4F8] hover:bg-indigo-100"}`}>
              {f}
            </button>
          ))}
        </div>

        {message && <p className="mb-3">{message}</p>}

        <div className={`${box} overflow-hidden`}>
          <div className={`${columns} hidden bg-[#383477] px-4 py-3 text-sm font-bold text-white`}>
            <span>ID</span><span>Applicant</span><span>Service</span><span>Appointment</span><span>Status</span><span>Action</span>
          </div>
          {shown.map((b) => (
            <div key={b.id} className={`${columns} border-b border-slate-200 px-4 py-3 last:border-0 hover:bg-[#F7F7FB]`}>
              <p className="font-bold">SC-{b.id}</p>
              <p>{b.customer}</p>
              <p>{b.service}</p>
              <p className="text-sm">{b.date} · {b.time}</p>
              <div><Badge status={b.status} /></div>
              <button onClick={() => manage(b)} className="mt-2 font-bold whitespace-nowrap text-[#514A9B] md:mt-0 md:text-left">Manage →</button>
            </div>
          ))}
          {!message && shown.length === 0 && <p className="p-4 text-[#77788A]">No applications found.</p>}
        </div>
      </section>

      <section className={`${band} -mb-14 bg-[#FFF1DE] shadow-[0_0_0_100vmax_#FFF1DE]`}>
        <h3 className="mb-4 text-center text-xl font-bold">Today’s appointments ({today.length})</h3>
        {today.length === 0 && <p className="text-center text-[#77788A]">No appointments for today.</p>}
        <div className="grid gap-3 md:grid-cols-3">
          {today.map((b) => (
            <button key={b.id} onClick={() => manage(b)} className="rounded-2xl bg-white p-4 text-left shadow-sm hover:shadow-md">
              <p className="text-2xl font-bold text-[#383477]">{b.time}</p>
              <p className="font-semibold">{b.service}</p>
              <p className="text-sm text-[#77788A]">{b.customer} · SC-{b.id}</p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

export default Dashboard;