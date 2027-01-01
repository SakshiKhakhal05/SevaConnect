import { useState } from "react";

// Confirm with the owner that this number is on WhatsApp
// Confirm with the owner that this number is on WhatsApp
const phone = "9694439240";

function Enquiry({ say }) {
  const message = "Hello, I need help with a service not listed on SevaConnect.";

  return (
    <p className="mt-6 text-center text-[#77788A]">
      {say("Can’t find your service?", "आपकी सेवा नहीं मिली?")}{" "}
      <a href={`https://wa.me/91${phone}?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer" className="font-semibold text-[#383477] underline">
        {say("Ask the centre", "केंद्र से पूछें")}
      </a>
    </p>
  );
}

export default Enquiry;