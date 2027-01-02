import { useEffect, useState } from "react";

const api = "http://localhost:5000/api";
const categories = ["Certificates", "Identity", "Education", "Payments", "Travel and transport", "Other"];
const oldCategory = { "Exam form": "Education", "Bill payment": "Payments" };
const iconChoices = ["📄", "📜", "🏠", "💰", "💳", "🪪", "👨‍👩‍👧", "💍", "🎓", "📝", "💡", "🚗", "🛂", "🚆", "🎫", "🏦", "🌾", "🏥", "🛒", "🖨️", "⚡", "💧", "📱", "🧾"];
const blank = { name: "", nameHi: "", category: "Certificates", description: "", fee: "", icon: "" };
const noDoc = { name: "", why: "", how: "" };
const input = "mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-normal focus:border-[#383477] focus:outline-none";
const primary = "rounded-xl bg-[#383477] px-4 py-2 font-semibold text-white";
const plain = "rounded-xl border border-slate-200 bg-white px-4 py-2 font-semibold";

function ManageServices({ token }) {
  const [services, setServices] = useState([]);
  const [form, setForm] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [doc, setDoc] = useState(noDoc);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");

  async function call(path, method = "GET", body) {
    const res = await fetch(api + path, {
      method,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: body && JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  }

  // Run an action and show any error
  const run = (action) => action().catch((error) => setMessage(error.message));
  const load = async () => setServices(await call("/operator/services"));
  const loadDocuments = async (id) => setDocuments(await call(`/services/${id}/documents`));

  useEffect(() => {
    run(load);
  }, [token]);

  function edit(s) {
    setMessage("");
    setDoc(noDoc);
    setDocuments([]);
    setForm({ id: s.id, name: s.name, nameHi: s.name_hi || "", category: s.category || oldCategory[s.name] || "Other", description: s.description, fee: s.fee ?? "", icon: s.icon || "" });
    run(() => loadDocuments(s.id));
    window.scrollTo(0, 0);
  }

  function save(e) {
    e.preventDefault();
    run(async () => {
      const saved = await call(`/operator/services${form.id ? `/${form.id}` : ""}`, form.id ? "PUT" : "POST", form);
      setForm({ ...form, id: saved.id });
      await load();
      setMessage("Saved");
    });
  }

  function toggle(s) {
    run(async () => {
      await call(`/operator/services/${s.id}/active`, "PATCH", { active: !s.is_active });
      await load();
      setMessage(`${s.name} is now ${s.is_active ? "hidden" : "visible"}`);
    });
  }

  function addDocument(e) {
    e.preventDefault();
    run(async () => {
      await call(`/operator/services/${form.id}/documents`, "POST", doc);
      setDoc(noDoc);
      await loadDocuments(form.id);
      setMessage("Document added");
    });
  }

  function removeDocument(d) {
    if (!window.confirm(`Remove "${d.name}"?`)) return;
    run(async () => {
      await call(`/operator/services/documents/${d.id}`, "DELETE");
      await loadDocuments(form.id);
      setMessage("Document removed");
    });
  }

  // A labelled text box for the service form
  const field = (label, key, props = {}) => (
    <label className="block text-sm font-semibold">
      {label}
      <input value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className={input} {...props} />
    </label>
  );

  if (form) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <button onClick={() => { setForm(null); setMessage(""); }} className="font-semibold text-[#514A9B]">← All services</button>

        <form onSubmit={save} className="space-y-3 rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-bold">{form.id ? "Edit service" : "Add service"}</h2>
          {field("Name in English", "name", { required: true })}
          {field("Name in Hindi", "nameHi")}
          <label className="block text-sm font-semibold">
            Category
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={input}>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>

          <div className="text-sm font-semibold">
            Icon {form.icon ? "" : "(none picked: the default is used)"}
            <div className="mt-2 flex flex-wrap gap-2">
              {iconChoices.map((choice) => (
                <button type="button" key={choice} aria-pressed={form.icon === choice} onClick={() => setForm({ ...form, icon: choice })} className={`size-11 rounded-xl border text-xl ${form.icon === choice ? "border-[#383477] bg-indigo-100 ring-2 ring-[#383477]" : "border-slate-200 bg-white"}`}>
                  {choice}
                </button>
              ))}
            </div>
          </div>

          {field("Short description", "description", { required: true })}
          {field("Assistance fee in ₹ (leave empty if it varies)", "fee", { type: "number", min: 0, step: 1 })}
          <button className={primary}>Save</button>
        </form>

        {message && <p role="status" className="font-semibold">{message}</p>}

        {form.id && (
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <h3 className="text-xl font-bold">Required documents</h3>
            {documents.length === 0 && <p className="text-[#77788A]">No documents yet.</p>}
            {documents.map((d) => (
              <div key={d.id} className="flex items-center justify-between gap-3 border-b border-slate-100 py-2">
                <span>{d.name}</span>
                <button onClick={() => removeDocument(d)} className="text-sm font-semibold text-red-700">Remove</button>
              </div>
            ))}
            <form onSubmit={addDocument} className="mt-4 space-y-2">
              <input value={doc.name} onChange={(e) => setDoc({ ...doc, name: e.target.value })} required placeholder="Document name" aria-label="Document name" className={input} />
              <input value={doc.why} onChange={(e) => setDoc({ ...doc, why: e.target.value })} placeholder="Why is it needed? (optional)" aria-label="Why is it needed" className={input} />
              <input value={doc.how} onChange={(e) => setDoc({ ...doc, how: e.target.value })} placeholder="Where to get it? (optional)" aria-label="Where to get it" className={input} />
              <button className={plain}>+ Add document</button>
            </form>
          </div>
        )}
      </div>
    );
  }

  const shown = services.filter((s) => s.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold">Manage services</h2>
        <button onClick={() => { setForm(blank); setDocuments([]); setDoc(noDoc); setMessage(""); }} className={primary}>+ Add service</button>
      </div>
      <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search services" aria-label="Search services" className={`${input} mt-4`} />
      {message && <p role="status" className="mt-3 font-semibold">{message}</p>}

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {shown.map((s) => (
          <div key={s.id} className={`flex items-center gap-3 rounded-2xl border border-slate-200 p-4 ${s.is_active ? "bg-white" : "bg-slate-100"}`}>
            <span className="text-2xl">{s.icon || "📄"}</span>
            <div className="flex-1">
              <p className="font-bold">{s.name}</p>
              <p className="text-sm text-[#77788A]">
                {s.fee == null ? "Fee varies" : `₹${s.fee}`} · {s.is_active ? "Visible" : "Hidden"}
              </p>
            </div>
            <button onClick={() => edit(s)} className={plain}>Edit</button>
            <button onClick={() => toggle(s)} className={plain}>{s.is_active ? "Hide" : "Show"}</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ManageServices;