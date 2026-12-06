"use client";
import { useState } from "react";

type Lead = { name: string; type: string; address: string; phone: string; website: string; lat: number; lon: number; status: string };

const THEMES: any = {
  violet: { 
    name: "Violet", 
    primary: "bg-violet-600", light: "bg-violet-100 text-violet-700", text: "text-violet-600", dot: "bg-violet-600", sidebarActive: "bg-violet-600",
    pageBg: "bg-[#f3f0ff]", cardBorder: "border-violet-200", headerBg: "bg-violet-600"
  },
  royal: { 
    name: "Royal Blue", 
    primary: "bg-[#1e40af]", light: "bg-blue-100 text-blue-800", text: "text-blue-700", dot: "bg-[#1e40af]", sidebarActive: "bg-[#1e40af]",
    pageBg: "bg-[#e8eefc]", cardBorder: "border-blue-200", headerBg: "bg-[#1e40af]"
  },
  green: { 
    name: "Green", 
    primary: "bg-emerald-600", light: "bg-emerald-100 text-emerald-700", text: "text-emerald-600", dot: "bg-emerald-600", sidebarActive: "bg-emerald-600",
    pageBg: "bg-[#eaf7ee]", cardBorder: "border-emerald-200", headerBg: "bg-emerald-600"
  },
};

export default function Dashboard() {
  const [city, setCity] = useState("Lahore");
  const [business, setBusiness] = useState("restaurant");
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("Welcome to CodeCelix Dashboard");
  const [search, setSearch] = useState("");
  const [themeKey, setThemeKey] = useState<"violet" | "royal" | "green">("royal");
  const t = THEMES[themeKey];

  async function searchLeads() {
    setLoading(true); setMsg("Fetching live leads from map..."); setLeads([]);
    try {
      const geo = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(city)}&limit=1`).then(r => r.json());
      if (!geo[0]) { setMsg("City not found"); setLoading(false); return; }
      const box = geo[0].boundingbox; const s = box[0], n = box[1], w = box[2], e = box[3];
      const query = `[out:json][timeout:25];(node["name"](${s},${w},${n},${e});way["name"](${s},${w},${n},${e}););out center 80;`;
      const data = await fetch("https://overpass-api.de/api/interpreter", { method: "POST", body: "data=" + encodeURIComponent(query), headers: { "Content-Type": "application/x-www-form-urlencoded" } }).then(r => r.json());
      const keyword = business.toLowerCase();
      const filtered = (data.elements || []).filter((el: any) => JSON.stringify(el.tags || {}).toLowerCase().includes(keyword));
      const list: Lead[] = filtered.slice(0, 60).map((el: any) => ({
        name: el.tags?.name || "Unknown Business", type: el.tags?.amenity || el.tags?.shop || business,
        address: [el.tags?.["addr:street"], el.tags?.["addr:city"] || city].filter(Boolean).join(", "),
        phone: el.tags?.phone || el.tags?.["contact:phone"] || "Not Available", website: el.tags?.website || "",
        lat: el.lat || el.center?.lat || 0, lon: el.lon || el.center?.lon || 0,
        status: el.tags?.phone ? "Hot 🔥" : "New"
      }));
      setLeads(list); setMsg(list.length ? `${list.length} leads found in ${city}` : "No leads found");
    } catch { setMsg("Internet slow, try again"); }
    setLoading(false);
  }

  function downloadCSV() {
    const header = "Name,Type,Address,Phone,Website,Map\n";
    const rows = leads.map(l => `"${l.name}","${l.type}","${l.address}","${l.phone}","${l.website}","https://www.google.com/maps/search/?api=1&query=${l.lat},${l.lon}"`).join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `${city}-${business}-leads.csv`; a.click();
  }

  const filteredLeads = leads.filter(l => l.name.toLowerCase().includes(search.toLowerCase()));
  const withPhone = leads.filter(l => l.phone !== "Not Available").length;

  return (
    <div className={`min-h-screen ${t.pageBg} text-black flex transition-colors duration-300`}>
      {/* SIDEBAR - Pro Plan Deleted */}
      <div className="hidden md:flex w-[240px] bg-[#0f0f1a] text-white flex-col p-5 fixed h-full">
        <h1 className="text-2xl font-black">CODECELIX<span className={t.text}>.</span></h1>
        <p className="text-xs text-gray-400 mt-1">Lead Finder Pro</p>
        <div className="mt-8 space-y-2">
          {["🏠 Dashboard","📋 All Leads","🔥 Hot Leads","⭐ Saved","⚙️ Settings"].map((m,i) => (
            <div key={m} className={`p-3 rounded-xl cursor-pointer ${i===0 ? t.sidebarActive : "hover:bg-white/10"}`}>{m}</div>
          ))}
        </div>
        <div className="mt-auto bg-white/10 p-4 rounded-2xl">
          <p className="font-bold text-sm">Total Leads Today</p>
          <p className="text-3xl font-black mt-1">{leads.length}</p>
          <p className="text-xs text-gray-400">Keep growing 🚀</p>
        </div>
      </div>

      <div className="flex-1 md:ml-[240px] p-4 md:p-8">
        {/* TOP BAR WITH THEME + BACKGROUND PREVIEW */}
        <div className={`${t.headerBg} text-white p-4 rounded-2xl flex justify-between items-center flex-wrap gap-3 shadow-md transition-colors duration-300`}>
          <div><h2 className="text-2xl md:text-3xl font-black">Lead Dashboard</h2><p className="text-white/80 text-sm">{msg} - Theme: {t.name}</p></div>
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex bg-white rounded-full p-1 shadow-sm items-center gap-1">
              <span className="text-xs font-bold px-2 text-black">🎨 Theme:</span>
              {(Object.keys(THEMES) as any[]).map(k => (
                <button key={k} onClick={()=>setThemeKey(k)} className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold ${themeKey===k ? "bg-black text-white" : "text-black hover:bg-gray-100"}`}>
                  <span className={`w-3 h-3 rounded-full ${THEMES[k].dot}`}></span>{THEMES[k].name}
                </button>
              ))}
            </div>
            <button onClick={downloadCSV} className="bg-black text-white px-4 py-2 rounded-xl text-sm font-bold">⬇ Export CSV</button>
            <div className="w-10 h-10 bg-white text-black rounded-full flex items-center justify-center font-bold">C</div>
          </div>
        </div>

        {/* STATS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          {[
            { label: "Total Leads", val: leads.length, color: t.primary, icon: "📋" },
            { label: "With Phone", val: withPhone, color: "bg-green-500", icon: "📞" },
            { label: "Hot Leads", val: leads.filter(l=>l.status.includes("Hot")).length, color: "bg-orange-500", icon: "🔥" },
            { label: "City", val: city, color: "bg-blue-500", icon: "📍" },
          ].map(s => (
            <div key={s.label} className={`bg-white p-5 rounded-2xl shadow-sm border ${t.cardBorder}`}><div className={`${s.color} w-10 h-10 rounded-xl flex items-center justify-center text-white text-lg`}>{s.icon}</div><p className="text-gray-500 text-sm mt-3">{s.label}</p><p className="text-2xl font-black truncate">{s.val}</p></div>
          ))}
        </div>

        {/* SEARCH */}
        <div className={`bg-white p-4 rounded-2xl shadow-sm mt-6 flex flex-col md:flex-row gap-3 border ${t.cardBorder}`}>
          <input value={city} onChange={e=>setCity(e.target.value)} placeholder="City: Lahore, Karachi" className="flex-1 p-3 rounded-xl border outline-none bg-gray-50" />
          <input value={business} onChange={e=>setBusiness(e.target.value)} placeholder="Business: restaurant, gym, salon" className="flex-1 p-3 rounded-xl border outline-none bg-gray-50" />
          <button onClick={searchLeads} disabled={loading} className={`${t.primary} text-white px-6 py-3 rounded-xl font-bold`}>{loading ? "Searching..." : "🔍 Find Leads"}</button>
        </div>

        <div className="flex gap-2 mt-4 flex-wrap">
          {["restaurant","gym","salon","school","hospital","hotel","pharmacy","cafe"].map(b => (
            <button key={b} onClick={()=>setBusiness(b)} className={`px-4 py-1.5 rounded-full text-sm font-medium ${business===b ? "bg-black text-white" : "bg-white border"}`}>{b}</button>
          ))}
        </div>

        {/* TABLE */}
        <div className={`bg-white rounded-2xl shadow-sm mt-6 overflow-hidden border ${t.cardBorder}`}>
          <div className="p-4 flex justify-between items-center flex-wrap gap-2">
            <h3 className="font-bold text-lg">All Leads ({filteredLeads.length})</h3>
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="🔍 Search in leads..." className="p-2 px-4 rounded-full border bg-gray-50 outline-none text-sm w-[220px]" />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="bg-gray-50 text-left text-gray-500"><th className="p-4">Business</th><th className="p-4">Type</th><th className="p-4">Address</th><th className="p-4">Phone</th><th className="p-4">Status</th><th className="p-4">Action</th></tr></thead>
              <tbody>
                {filteredLeads.length===0 && <tr><td colSpan={6} className="p-8 text-center text-gray-400">{loading ? "Loading leads..." : "No leads yet. Search karein"}</td></tr>}
                {filteredLeads.map((l,i)=>(
                  <tr key={i} className="border-t hover:bg-gray-50"><td className="p-4 font-bold flex items-center gap-3"><span className={`w-9 h-9 ${t.light} rounded-full flex items-center justify-center font-black`}>{l.name[0]}</span>{l.name}</td><td className="p-4"><span className="bg-gray-100 px-2 py-1 rounded-full text-xs">{l.type}</span></td><td className="p-4 text-gray-500 max-w-[200px] truncate">{l.address}</td><td className="p-4">{l.phone}</td><td className="p-4"><span className={`px-2 py-1 rounded-full text-xs font-bold ${l.status.includes("Hot") ? "bg-orange-100 text-orange-600" : "bg-green-100 text-green-600"}`}>{l.status}</span></td><td className="p-4"><a target="_blank" href={`https://www.google.com/maps/search/?api=1&query=${l.lat},${l.lon}`} className={`${t.text} font-bold underline`}>View Map →</a></td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}