import React from "react";

type HelpContact = {
  name: string;
  phone: string;
  email?: string;
  type: "Fire Service" | "Hospital" | "Ambulance" | "Police" | "Electricity" | "Gas" | "Blood Bank" | "Others";
};

const helpContacts: HelpContact[] = [
  { name: "National Fire Service", phone: "102", email: "fire@emergency.gov.bd", type: "Fire Service" },
  { name: "Local Fire Station  ", phone: "+880-2-7312922", type: "Fire Service" },
  { name: "Dhaka Medical College Hospital", phone: "+880-2-8626812", email: "info@dmch.gov.bd", type: "Hospital" },
  { name: "Square Hospital", phone: "+880-2-8144466", email: "info@squarehospital.com", type: "Hospital" },
  { name: "Apollo Hospital Dhaka", phone: "+880-2-8401661", email: "contact@apollodhaka.com", type: "Hospital" },
  { name: "Popular Diagnostic Centre", phone: "+880-2-9669480", type: "Hospital" },
  { name: "Ambulance Emergency Service", phone: "199", email: "ambulance@emergency.gov.bd", type: "Ambulance" },
  { name: "Red Crescent Ambulance", phone: "+880-2-9330188", email: "info@bdrcs.org", type: "Ambulance" },
  { name: "Al-Markazul Ambulance", phone: "+880-1711-532429", type: "Ambulance" },
  { name: "Bangladesh Police (Emergency)", phone: "100", email: "help@police.gov.bd", type: "Police" },
  { name: "Rapid Action Battalion (RAB)", phone: "+880-2-8961105", email: "info@rab.gov.bd", type: "Police" },
  { name: "DMP Control Room", phone: "+880-2-9556010", type: "Police" },
  { name: "DESCO Electricity Emergency", phone: "+880-2-7913131", email: "support@desco.org.bd", type: "Electricity" },
  { name: "DPDC Electricity Emergency", phone: "+880-2-9563360", email: "info@dpdc.org.bd", type: "Electricity" },
  { name: "Titas Gas Emergency", phone: "+880-2-9330365", email: "info@titasgas.org.bd", type: "Gas" },
  { name: "Emergency Blood Bank – Badhon", phone: "+880-1755-660550", email: "badhon@blood.org", type: "Blood Bank" },
  { name: "Quantum Blood Bank", phone: "+880-2-9349478", email: "info@quantummethod.org.bd", type: "Blood Bank" },
  { name: "Sandhani Blood Bank", phone: "+880-2-8616641", type: "Blood Bank" },
  { name: "Child Helpline 1098", phone: "1098", email: "childhelpline@dss.gov.bd", type: "Others" },
  { name: "Women & Children Abuse Helpline", phone: "109", email: "support@moj.gov.bd", type: "Others" },
  { name: "National Helpline Centre (NHC)", phone: "333", email: "info@nhc.gov.bd", type: "Others" },
];

const HelpInfo: React.FC = () => {
  return (
    <div className="p-6 max-w-5xl mx-auto text-black dark:text-white">
      <h1 className="text-3xl font-bold text-center mb-8">📞 Help & Emergency Contacts</h1>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {helpContacts.map((contact, idx) => (
          <div
            key={idx}
            className="border rounded-xl p-4 shadow hover:shadow-md transition"
          >
            <h2 className="text-lg font-semibold">{contact.name}</h2>
            <p className="text-sm text-gray-500">{contact.type}</p>
            <p className="mt-2">
              📞 <span className="font-medium">{contact.phone}</span>
            </p>
            {contact.email && (
              <p>
                ✉️ <span className="text-blue-600">{contact.email}</span>
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default HelpInfo;
