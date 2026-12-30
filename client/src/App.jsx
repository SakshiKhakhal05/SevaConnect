import { useEffect, useState } from "react";
import Login from "./Login.jsx";
import Book from "./Book.jsx";
function App() {
  const [services, setServices] = useState([]);
  const [message, setMessage] = useState("Loading...");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [ticked, setTicked] = useState([]);
    const [user, setUser] = useState(null);
  // Load the services when the page appears
  useEffect(() => {
    fetch("http://localhost:5000/api/services")
      .then((res) => {
        if (!res.ok) throw new Error("Request failed");
        return res.json();
      })
      .then((data) => {
        setServices(data);
        setMessage("");
      })
      .catch(() => setMessage("Could not load services"));
  }, []);

  // Load the documents for the tapped service
  function showDocuments(id) {
    setSelectedId(id);
    setDocuments([]);
    setTicked([]);
    fetch(`http://localhost:5000/api/services/${id}/documents`)
      .then((res) => {
        if (!res.ok) throw new Error("Request failed");
        return res.json();
      })
      .then((data) => setDocuments(data))
      .catch(() => setMessage("Could not load documents"));
  }

  // Tick or untick one document
  function toggle(docId) {
    setTicked(
      ticked.includes(docId)
        ? ticked.filter((id) => id !== docId)
        : [...ticked, docId]
    );
  }

  // Services that match the search
  const visibleServices = services.filter((service) =>
    service.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main className="mx-auto min-h-screen max-w-md bg-green-50 px-4 py-6 text-green-900">
      <h1 className="mb-4 text-3xl font-bold">SevaConnect</h1>
            {user ? (
        <div className="mb-4 flex items-center justify-between">
          <p>Hello, {user.name}</p>
          <button onClick={() => setUser(null)} className="underline">
            Log out
          </button>
        </div>
      ) : (
        <Login onLogin={setUser} />
      )}
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search a service"
        aria-label="Search a service"
        className="mb-4 w-full rounded-full border-2 border-green-900 bg-white px-4 py-3"
      />

      <p>{message}</p>

      {visibleServices.map((service) => (
        <div key={service.id} className="mb-3 rounded-2xl border-2 border-green-900 bg-white p-4">
          <h2 className="text-xl font-bold">{service.name}</h2>
          <p>{service.description}</p>
          <p className="mt-2 font-semibold">₹{service.fee}</p>

          <button
            onClick={() => showDocuments(service.id)}
            className="mt-2 rounded-full bg-green-900 px-4 py-2 text-white"
          >
            View documents
          </button>

          {selectedId === service.id && (
            <div className="mt-3">
              {documents.map((doc) => (
                <label key={doc.id} className="flex items-center gap-2 py-2">
                  <input
                    type="checkbox"
                    checked={ticked.includes(doc.id)}
                    onChange={() => toggle(doc.id)}
                  />
                  {doc.name}
                </label>
              ))}
              {documents.length > 0 && (
                <p className="font-semibold">
                  Missing: {documents.length - ticked.length}
                </p>
              )}
                            {user ? (
                <Book serviceId={service.id} token={user.token} />
              ) : (
                <p>Log in to book an appointment.</p>
              )}
            </div>
          )}
        </div>
      ))}
    </main>
  );
}

export default App;