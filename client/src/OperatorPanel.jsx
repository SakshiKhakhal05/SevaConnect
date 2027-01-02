import { useState } from "react";
import Dashboard from "./Dashboard.jsx";
import ManageServices from "./ManageServices.jsx";

function OperatorPanel({ token }) {
  const [tab, setTab] = useState("bookings");
  const style = (name) =>
    `rounded-full px-5 py-2 font-semibold ${tab === name ? "bg-[#383477] text-white" : "bg-white shadow-sm"}`;

  return (
    <div>
      <div className="mb-6 flex justify-center gap-2">
        <button onClick={() => setTab("bookings")} className={style("bookings")}>Bookings</button>
        <button onClick={() => setTab("services")} className={style("services")}>Manage services</button>
      </div>
      {tab === "bookings" ? (
        <div className="pt-6">
          <Dashboard token={token} />
        </div>
      ) : (
        <ManageServices token={token} />
      )}
    </div>
  );
}

export default OperatorPanel;