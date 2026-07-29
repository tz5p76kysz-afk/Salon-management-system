import React, { useState, useEffect, useMemo } from "react";
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  Sparkles,
  Store,
  Plus,
  X,
  Search,
  Clock,
  ChevronLeft,
  ChevronRight,
  Scissors,
  Brush,
  Hand,
  TrendingUp,
  CheckCircle2,
  CircleDashed,
} from "lucide-react";

/* ---------- Theme tokens ----------
   ink      #1C1712  near-black warm background
   parchment#F3ECDF  ivory surface / text-on-ink
   plum     #6E2A3D  primary accent (signature)
   gold     #C9A66B  hairline / secondary accent
   sage     #7C8B6F  confirmed/success
   clay     #B5502C  cancelled/warning
--------------------------------------*/
const COLORS = {
  ink: "#1C1712",
  inkSoft: "#241E18",
  parchment: "#F3ECDF",
  parchmentDim: "#C9C0AE",
  plum: "#6E2A3D",
  plumSoft: "#8C3B52",
  gold: "#C9A66B",
  sage: "#7C8B6F",
  clay: "#B5502C",
  line: "rgba(243,236,223,0.12)",
};

const CATEGORY_META = {
  hair: { label: "Hair", icon: Scissors, color: COLORS.gold },
  makeup: { label: "Makeup", icon: Brush, color: COLORS.plumSoft },
  nail: { label: "Nail", icon: Hand, color: COLORS.sage },
};

const uid = () => Math.random().toString(36).slice(2, 10);

const DEFAULT_SERVICES = [
  { id: uid(), name: "Signature Cut & Style", category: "hair", duration: 60, price: 65 },
  { id: uid(), name: "Balayage", category: "hair", duration: 150, price: 220 },
  { id: uid(), name: "Bridal Makeup", category: "makeup", duration: 90, price: 180 },
  { id: uid(), name: "Everyday Glam", category: "makeup", duration: 45, price: 75 },
  { id: uid(), name: "Gel Manicure", category: "nail", duration: 45, price: 48 },
  { id: uid(), name: "Full Set Acrylic", category: "nail", duration: 90, price: 85 },
];

const DEFAULT_STAFF = [
  { id: uid(), name: "Nadia" },
  { id: uid(), name: "Rami" },
  { id: uid(), name: "Layla" },
];

const DEFAULT_CLIENTS = [
  { id: uid(), name: "Sara Haddad", phone: "079 123 4567", visits: 8, spent: 640 },
  { id: uid(), name: "Dana Khoury", phone: "077 654 3210", visits: 3, spent: 195 },
  { id: uid(), name: "Farah Odeh", phone: "078 222 1190", visits: 12, spent: 1180 },
];

function todayISO(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
}

const HOURS = Array.from({ length: 11 }, (_, i) => 9 + i); // 9..19

function seedAppointments(services, staff, clients) {
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const list = [];
  [0, 1].forEach((offset) => {
    for (let i = 0; i < 5; i++) {
      const svc = pick(services);
      const hour = HOURS[Math.floor(Math.random() * (HOURS.length - 2))];
      list.push({
        id: uid(),
        date: todayISO(offset),
        time: `${String(hour).padStart(2, "0")}:00`,
        staffId: pick(staff).id,
        serviceId: svc.id,
        clientId: pick(clients).id,
        status: offset === 0 ? pick(["confirmed", "confirmed", "pending"]) : "completed",
      });
    }
  });
  return list;
}

export default function SalonApp() {
  const [view, setView] = useState("dashboard");
  const [services, setServices] = useState(DEFAULT_SERVICES);
  const [staff] = useState(DEFAULT_STAFF);
  const [clients, setClients] = useState(DEFAULT_CLIENTS);
  const [appointments, setAppointments] = useState(() =>
    seedAppointments(DEFAULT_SERVICES, DEFAULT_STAFF, DEFAULT_CLIENTS)
  );
  const [loaded, setLoaded] = useState(false);
  const [dayOffset, setDayOffset] = useState(0);
  const [modal, setModal] = useState(null); // { slot } | null
  const [salonName, setSalonName] = useState("Studio Marchetti");

  // ---- persistence ----
  useEffect(() => {
    (async () => {
      try {
        const res = await window.storage.get("salon:state");
        if (res?.value) {
          const parsed = JSON.parse(res.value);
          if (parsed.services) setServices(parsed.services);
          if (parsed.clients) setClients(parsed.clients);
          if (parsed.appointments) setAppointments(parsed.appointments);
          if (parsed.salonName) setSalonName(parsed.salonName);
        }
      } catch (e) {
        /* first run, nothing stored yet */
      } finally {
        setLoaded(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const t = setTimeout(() => {
      window.storage
        .set("salon:state", JSON.stringify({ services, clients, appointments, salonName }))
        .catch(() => {});
    }, 300);
    return () => clearTimeout(t);
  }, [services, clients, appointments, salonName, loaded]);

  const serviceById = useMemo(() => Object.fromEntries(services.map((s) => [s.id, s])), [services]);
  const clientById = useMemo(() => Object.fromEntries(clients.map((c) => [c.id, c])), [clients]);
  const staffById = useMemo(() => Object.fromEntries(staff.map((s) => [s.id, s])), [staff]);

  const todaysAppts = appointments.filter((a) => a.date === todayISO(0));
  const weekRevenue = appointments
    .filter((a) => a.status === "completed")
    .reduce((sum, a) => sum + (serviceById[a.serviceId]?.price || 0), 0);
  const pendingCount = appointments.filter((a) => a.status === "pending").length;

  function addAppointment(payload) {
    setAppointments((prev) => [...prev, { id: uid(), status: "confirmed", ...payload }]);
    setModal(null);
  }

  function updateStatus(id, status) {
    setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
  }

  return (
    <div
      style={{ background: COLORS.ink, color: COLORS.parchment, fontFamily: "'Inter', ui-sans-serif, system-ui" }}
      className="w-full min-h-full flex"
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Inter:wght@400;500;600;700&display=swap');
        .font-display { font-family: 'Fraunces', serif; }
        .swatch-dot { width: 8px; height: 8px; border-radius: 999px; display: inline-block; flex-shrink: 0; }
        ::-webkit-scrollbar { width: 8px; height: 8px; }
        ::-webkit-scrollbar-thumb { background: rgba(243,236,223,0.15); border-radius: 999px; }
        button:focus-visible, input:focus-visible, select:focus-visible { outline: 2px solid ${COLORS.gold}; outline-offset: 2px; }
      `}</style>

      {/* Sidebar */}
      <aside
        style={{ borderRight: `1px solid ${COLORS.line}`, background: COLORS.inkSoft }}
        className="w-56 shrink-0 flex flex-col p-4 gap-1"
      >
        <div className="flex items-center gap-2 px-2 py-3 mb-3">
          <div
            style={{ background: COLORS.plum }}
            className="w-8 h-8 rounded-full flex items-center justify-center"
          >
            <Sparkles size={16} color={COLORS.parchment} />
          </div>
          <div className="font-display text-lg leading-tight" style={{ color: COLORS.parchment }}>
            {salonName}
          </div>
        </div>

        {[
          { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
          { key: "calendar", label: "Calendar", icon: CalendarDays },
          { key: "clients", label: "Clients", icon: Users },
          { key: "services", label: "Services", icon: Sparkles },
          { key: "booking", label: "Booking page", icon: Store },
        ].map((item) => {
          const Icon = item.icon;
          const active = view === item.key;
          return (
            <button
              key={item.key}
              onClick={() => setView(item.key)}
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors"
              style={{
                background: active ? "rgba(201,166,107,0.14)" : "transparent",
                color: active ? COLORS.gold : COLORS.parchmentDim,
              }}
            >
              <Icon size={16} />
              {item.label}
            </button>
          );
        })}

        <div className="mt-auto px-3 py-3 text-xs" style={{ color: COLORS.parchmentDim }}>
          Demo data · saved locally
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 min-w-0 p-8 overflow-y-auto" style={{ maxHeight: "100vh" }}>
        {view === "dashboard" && (
          <Dashboard
            todaysAppts={todaysAppts}
            weekRevenue={weekRevenue}
            pendingCount={pendingCount}
            serviceById={serviceById}
            clientById={clientById}
            staffById={staffById}
            updateStatus={updateStatus}
          />
        )}

        {view === "calendar" && (
          <CalendarView
            dayOffset={dayOffset}
            setDayOffset={setDayOffset}
            staff={staff}
            appointments={appointments.filter((a) => a.date === todayISO(dayOffset))}
            serviceById={serviceById}
            clientById={clientById}
            onSlotClick={(slot) => setModal({ slot })}
            updateStatus={updateStatus}
          />
        )}

        {view === "clients" && <ClientsView clients={clients} setClients={setClients} appointments={appointments} serviceById={serviceById} />}

        {view === "services" && <ServicesView services={services} setServices={setServices} />}

        {view === "booking" && (
          <BookingPage
            salonName={salonName}
            services={services}
            staff={staff}
            onBook={(payload) => {
              // find-or-create a lightweight client record for the demo
              const guestId = uid();
              setClients((prev) => [...prev, { id: guestId, name: payload.name, phone: payload.phone, visits: 0, spent: 0 }]);
              addAppointment({
                date: payload.date,
                time: payload.time,
                staffId: payload.staffId,
                serviceId: payload.serviceId,
                clientId: guestId,
                status: "pending",
              });
            }}
          />
        )}
      </main>

      {modal && (
        <AppointmentModal
          slot={modal.slot}
          services={services}
          clients={clients}
          onClose={() => setModal(null)}
          onSave={addAppointment}
        />
      )}
    </div>
  );
}

/* ---------------- Dashboard ---------------- */
function Dashboard({ todaysAppts, weekRevenue, pendingCount, serviceById, clientById, staffById, updateStatus }) {
  return (
    <div>
      <Header title="Dashboard" subtitle="Today at a glance" />

      <div className="grid grid-cols-3 gap-4 mb-8">
        <StatCard label="Today's appointments" value={todaysAppts.length} icon={CalendarDays} />
        <StatCard label="Completed revenue" value={`JD ${weekRevenue}`} icon={TrendingUp} />
        <StatCard label="Awaiting confirmation" value={pendingCount} icon={CircleDashed} accent={COLORS.clay} />
      </div>

      <div className="font-display text-xl mb-3" style={{ color: COLORS.parchment }}>
        Today's schedule
      </div>
      <div className="flex flex-col gap-2">
        {todaysAppts.length === 0 && <EmptyNote text="Nothing booked yet today." />}
        {todaysAppts
          .sort((a, b) => a.time.localeCompare(b.time))
          .map((a) => {
            const svc = serviceById[a.serviceId];
            const meta = CATEGORY_META[svc?.category];
            return (
              <div
                key={a.id}
                className="flex items-center justify-between px-4 py-3 rounded-lg"
                style={{ background: COLORS.inkSoft, border: `1px solid ${COLORS.line}` }}
              >
                <div className="flex items-center gap-3">
                  <span className="swatch-dot" style={{ background: meta?.color }} />
                  <div>
                    <div className="text-sm font-medium">{clientById[a.clientId]?.name || "Guest"}</div>
                    <div className="text-xs" style={{ color: COLORS.parchmentDim }}>
                      {svc?.name} · {staffById[a.staffId]?.name} · {a.time}
                    </div>
                  </div>
                </div>
                <StatusPill status={a.status} onChange={(s) => updateStatus(a.id, s)} />
              </div>
            );
          })}
      </div>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, accent }) {
  return (
    <div className="rounded-xl p-5" style={{ background: COLORS.inkSoft, border: `1px solid ${COLORS.line}` }}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs uppercase tracking-wide" style={{ color: COLORS.parchmentDim }}>
          {label}
        </span>
        <Icon size={16} color={accent || COLORS.gold} />
      </div>
      <div className="font-display text-3xl" style={{ color: COLORS.parchment }}>
        {value}
      </div>
    </div>
  );
}

function StatusPill({ status, onChange }) {
  const map = {
    confirmed: { label: "Confirmed", color: COLORS.sage },
    pending: { label: "Pending", color: COLORS.gold },
    completed: { label: "Completed", color: COLORS.parchmentDim },
    cancelled: { label: "Cancelled", color: COLORS.clay },
  };
  const cur = map[status] || map.pending;
  return (
    <select
      value={status}
      onChange={(e) => onChange(e.target.value)}
      className="text-xs rounded-full px-3 py-1 bg-transparent"
      style={{ border: `1px solid ${cur.color}`, color: cur.color }}
    >
      {Object.entries(map).map(([k, v]) => (
        <option key={k} value={k} style={{ background: COLORS.ink, color: COLORS.parchment }}>
          {v.label}
        </option>
      ))}
    </select>
  );
}

function EmptyNote({ text }) {
  return (
    <div
      className="text-sm px-4 py-6 rounded-lg text-center"
      style={{ color: COLORS.parchmentDim, border: `1px dashed ${COLORS.line}` }}
    >
      {text}
    </div>
  );
}

function Header({ title, subtitle, action }) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div>
        <div className="font-display text-2xl" style={{ color: COLORS.parchment }}>
          {title}
        </div>
        {subtitle && (
          <div className="text-sm mt-1" style={{ color: COLORS.parchmentDim }}>
            {subtitle}
          </div>
        )}
      </div>
      {action}
    </div>
  );
}

/* ---------------- Calendar ---------------- */
function CalendarView({ dayOffset, setDayOffset, staff, appointments, serviceById, clientById, onSlotClick, updateStatus }) {
  const dateLabel = new Date(todayISO(dayOffset)).toLocaleDateString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric",
  });

  const byStaffHour = {};
  appointments.forEach((a) => {
    const hour = parseInt(a.time.split(":")[0], 10);
    byStaffHour[`${a.staffId}-${hour}`] = a;
  });

  return (
    <div>
      <Header
        title="Calendar"
        subtitle={dateLabel}
        action={
          <div className="flex items-center gap-2">
            <IconButton icon={ChevronLeft} onClick={() => setDayOffset((d) => d - 1)} />
            <button
              onClick={() => setDayOffset(0)}
              className="text-xs px-3 py-1.5 rounded-full"
              style={{ border: `1px solid ${COLORS.line}`, color: COLORS.parchmentDim }}
            >
              Today
            </button>
            <IconButton icon={ChevronRight} onClick={() => setDayOffset((d) => d + 1)} />
          </div>
        }
      />

      <div className="rounded-xl overflow-hidden" style={{ border: `1px solid ${COLORS.line}` }}>
        <div
          className="grid"
          style={{ gridTemplateColumns: `72px repeat(${staff.length}, 1fr)` }}
        >
          <div style={{ background: COLORS.inkSoft, borderBottom: `1px solid ${COLORS.line}` }} className="p-3" />
          {staff.map((s) => (
            <div
              key={s.id}
              className="p-3 text-sm font-medium text-center"
              style={{ background: COLORS.inkSoft, borderBottom: `1px solid ${COLORS.line}`, borderLeft: `1px solid ${COLORS.line}` }}
            >
              {s.name}
            </div>
          ))}

          {HOURS.map((hour) => (
            <React.Fragment key={hour}>
              <div
                className="p-3 text-xs text-right pr-3"
                style={{ color: COLORS.parchmentDim, borderTop: `1px solid ${COLORS.line}` }}
              >
                {hour}:00
              </div>
              {staff.map((s) => {
                const appt = byStaffHour[`${s.id}-${hour}`];
                const svc = appt && serviceById[appt.serviceId];
                const meta = svc && CATEGORY_META[svc.category];
                return (
                  <div
                    key={s.id + hour}
                    onClick={() => !appt && onSlotClick({ staffId: s.id, time: `${String(hour).padStart(2, "0")}:00`, date: todayISO(dayOffset) })}
                    className="p-2 min-h-[52px] cursor-pointer transition-colors"
                    style={{ borderTop: `1px solid ${COLORS.line}`, borderLeft: `1px solid ${COLORS.line}` }}
                  >
                    {appt ? (
                      <div
                        className="h-full rounded-md px-2 py-1.5 text-xs"
                        style={{ background: `${meta.color}26`, border: `1px solid ${meta.color}` }}
                      >
                        <div className="font-medium truncate" style={{ color: COLORS.parchment }}>
                          {clientById[appt.clientId]?.name || "Guest"}
                        </div>
                        <div style={{ color: COLORS.parchmentDim }} className="truncate">
                          {svc.name}
                        </div>
                      </div>
                    ) : (
                      <div className="h-full flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                        <Plus size={14} color={COLORS.parchmentDim} />
                      </div>
                    )}
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}

function IconButton({ icon: Icon, onClick }) {
  return (
    <button
      onClick={onClick}
      className="w-8 h-8 rounded-full flex items-center justify-center"
      style={{ border: `1px solid ${COLORS.line}` }}
    >
      <Icon size={14} color={COLORS.parchmentDim} />
    </button>
  );
}

/* ---------------- Clients ---------------- */
function ClientsView({ clients, setClients, appointments, serviceById }) {
  const [query, setQuery] = useState("");
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "" });

  const filtered = clients.filter((c) => c.name.toLowerCase().includes(query.toLowerCase()));

  function saveClient() {
    if (!form.name.trim()) return;
    setClients((prev) => [...prev, { id: uid(), name: form.name, phone: form.phone, visits: 0, spent: 0 }]);
    setForm({ name: "", phone: "" });
    setAdding(false);
  }

  return (
    <div>
      <Header
        title="Clients"
        subtitle={`${clients.length} in your books`}
        action={
          <button
            onClick={() => setAdding(true)}
            className="flex items-center gap-2 text-sm px-4 py-2 rounded-full"
            style={{ background: COLORS.plum, color: COLORS.parchment }}
          >
            <Plus size={14} /> Add client
          </button>
        }
      />

      <div className="relative mb-4 max-w-sm">
        <Search size={14} style={{ position: "absolute", left: 12, top: 12, color: COLORS.parchmentDim }} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search clients"
          className="w-full pl-9 pr-3 py-2.5 rounded-lg text-sm bg-transparent"
          style={{ border: `1px solid ${COLORS.line}`, color: COLORS.parchment }}
        />
      </div>

      <div className="rounded-xl overflow-hidden" style={{ border: `1px solid ${COLORS.line}` }}>
        {filtered.length === 0 && <EmptyNote text="No clients match your search." />}
        {filtered.map((c, i) => (
          <div
            key={c.id}
            className="flex items-center justify-between px-4 py-3"
            style={{ borderTop: i === 0 ? "none" : `1px solid ${COLORS.line}`, background: COLORS.inkSoft }}
          >
            <div>
              <div className="text-sm font-medium">{c.name}</div>
              <div className="text-xs" style={{ color: COLORS.parchmentDim }}>
                {c.phone || "No phone on file"}
              </div>
            </div>
            <div className="text-xs text-right" style={{ color: COLORS.parchmentDim }}>
              <div>{c.visits} visits</div>
              <div>JD {c.spent} lifetime</div>
            </div>
          </div>
        ))}
      </div>

      {adding && (
        <Modal onClose={() => setAdding(false)} title="Add client">
          <Field label="Name">
            <input className="modal-input" style={inputStyle} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field label="Phone">
            <input className="modal-input" style={inputStyle} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </Field>
          <ModalActions onCancel={() => setAdding(false)} onSave={saveClient} saveLabel="Add client" />
        </Modal>
      )}
    </div>
  );
}

/* ---------------- Services ---------------- */
function ServicesView({ services, setServices }) {
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ name: "", category: "hair", duration: 45, price: 50 });

  const grouped = ["hair", "makeup", "nail"].map((cat) => ({
    cat,
    items: services.filter((s) => s.category === cat),
  }));

  function saveService() {
    if (!form.name.trim()) return;
    setServices((prev) => [...prev, { id: uid(), ...form, duration: Number(form.duration), price: Number(form.price) }]);
    setForm({ name: "", category: "hair", duration: 45, price: 50 });
    setAdding(false);
  }

  return (
    <div>
      <Header
        title="Services"
        subtitle="Your menu, organized by category"
        action={
          <button
            onClick={() => setAdding(true)}
            className="flex items-center gap-2 text-sm px-4 py-2 rounded-full"
            style={{ background: COLORS.plum, color: COLORS.parchment }}
          >
            <Plus size={14} /> Add service
          </button>
        }
      />

      <div className="flex flex-col gap-6">
        {grouped.map(({ cat, items }) => {
          const meta = CATEGORY_META[cat];
          const Icon = meta.icon;
          return (
            <div key={cat}>
              <div className="flex items-center gap-2 mb-2">
                <Icon size={14} color={meta.color} />
                <span className="text-sm font-medium" style={{ color: meta.color }}>
                  {meta.label}
                </span>
              </div>
              <div className="rounded-xl overflow-hidden" style={{ border: `1px solid ${COLORS.line}` }}>
                {items.length === 0 && <EmptyNote text={`No ${meta.label.toLowerCase()} services yet.`} />}
                {items.map((s, i) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between px-4 py-3"
                    style={{ borderTop: i === 0 ? "none" : `1px solid ${COLORS.line}`, background: COLORS.inkSoft }}
                  >
                    <div className="flex items-center gap-2">
                      <span className="swatch-dot" style={{ background: meta.color }} />
                      <span className="text-sm">{s.name}</span>
                    </div>
                    <div className="text-xs flex gap-4" style={{ color: COLORS.parchmentDim }}>
                      <span>{s.duration} min</span>
                      <span>JD {s.price}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {adding && (
        <Modal onClose={() => setAdding(false)} title="Add service">
          <Field label="Name">
            <input style={inputStyle} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field label="Category">
            <select style={inputStyle} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {Object.entries(CATEGORY_META).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>
          </Field>
          <div className="flex gap-3">
            <Field label="Duration (min)">
              <input type="number" style={inputStyle} value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} />
            </Field>
            <Field label="Price (JD)">
              <input type="number" style={inputStyle} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            </Field>
          </div>
          <ModalActions onCancel={() => setAdding(false)} onSave={saveService} saveLabel="Add service" />
        </Modal>
      )}
    </div>
  );
}

/* ---------------- Client-facing booking page ---------------- */
function BookingPage({ salonName, services, staff, onBook }) {
  const [category, setCategory] = useState("hair");
  const [serviceId, setServiceId] = useState(services.find((s) => s.category === "hair")?.id || "");
  const [staffId, setStaffId] = useState(staff[0]?.id || "");
  const [date, setDate] = useState(todayISO(1));
  const [time, setTime] = useState("10:00");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [done, setDone] = useState(false);

  const filteredServices = services.filter((s) => s.category === category);

  function submit() {
    if (!name.trim() || !serviceId) return;
    onBook({ serviceId, staffId, date, time, name, phone });
    setDone(true);
  }

  if (done) {
    return (
      <div className="max-w-md mx-auto text-center py-24">
        <CheckCircle2 size={32} color={COLORS.sage} className="mx-auto mb-4" />
        <div className="font-display text-2xl mb-2">Request sent</div>
        <p className="text-sm" style={{ color: COLORS.parchmentDim }}>
          {salonName} will confirm your appointment shortly. This booking now shows as "pending" on the salon's calendar.
        </p>
        <button
          onClick={() => setDone(false)}
          className="mt-6 text-xs px-4 py-2 rounded-full"
          style={{ border: `1px solid ${COLORS.line}` }}
        >
          Book another
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto">
      <div className="text-center mb-8">
        <div className="font-display text-3xl mb-1">{salonName}</div>
        <div className="text-sm" style={{ color: COLORS.parchmentDim }}>
          This is the page your clients see to book online.
        </div>
      </div>

      <div className="flex gap-2 mb-5">
        {Object.entries(CATEGORY_META).map(([k, v]) => {
          const Icon = v.icon;
          const active = category === k;
          return (
            <button
              key={k}
              onClick={() => {
                setCategory(k);
                const first = services.find((s) => s.category === k);
                setServiceId(first?.id || "");
              }}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm"
              style={{
                border: `1px solid ${active ? v.color : COLORS.line}`,
                color: active ? v.color : COLORS.parchmentDim,
                background: active ? `${v.color}1a` : "transparent",
              }}
            >
              <Icon size={14} /> {v.label}
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 mb-3">
        {filteredServices.map((s) => (
          <button
            key={s.id}
            onClick={() => setServiceId(s.id)}
            className="flex items-center justify-between px-4 py-3 rounded-lg text-left"
            style={{
              border: `1px solid ${serviceId === s.id ? COLORS.gold : COLORS.line}`,
              background: COLORS.inkSoft,
            }}
          >
            <div>
              <div className="text-sm font-medium">{s.name}</div>
              <div className="text-xs" style={{ color: COLORS.parchmentDim }}>
                {s.duration} min
              </div>
            </div>
            <div className="text-sm" style={{ color: COLORS.gold }}>
              JD {s.price}
            </div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 mb-3">
        <Field label="Stylist">
          <select style={inputStyle} value={staffId} onChange={(e) => setStaffId(e.target.value)}>
            {staff.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Date">
          <input type="date" style={inputStyle} value={date} onChange={(e) => setDate(e.target.value)} />
        </Field>
      </div>

      <Field label="Time">
        <select style={inputStyle} value={time} onChange={(e) => setTime(e.target.value)}>
          {HOURS.map((h) => (
            <option key={h} value={`${String(h).padStart(2, "0")}:00`}>
              {h}:00
            </option>
          ))}
        </select>
      </Field>

      <div className="grid grid-cols-2 gap-3 my-3">
        <Field label="Your name">
          <input style={inputStyle} value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label="Phone">
          <input style={inputStyle} value={phone} onChange={(e) => setPhone(e.target.value)} />
        </Field>
      </div>

      <button
        onClick={submit}
        disabled={!name.trim() || !serviceId}
        className="w-full py-3 rounded-lg text-sm font-medium mt-2"
        style={{ background: name.trim() && serviceId ? COLORS.plum : COLORS.inkSoft, color: COLORS.parchment, opacity: name.trim() && serviceId ? 1 : 0.5 }}
      >
        Request appointment
      </button>
    </div>
  );
}

/* ---------------- Shared modal bits ---------------- */
const inputStyle = {
  width: "100%",
  background: "transparent",
  border: `1px solid ${COLORS.line}`,
  borderRadius: 8,
  padding: "8px 10px",
  fontSize: 13,
  color: COLORS.parchment,
};

function Field({ label, children }) {
  return (
    <div className="flex-1 mb-3">
      <label className="text-xs block mb-1" style={{ color: COLORS.parchmentDim }}>
        {label}
      </label>
      {children}
    </div>
  );
}

function Modal({ title, children, onClose }) {
  return (
    <div
      className="fixed inset-0 flex items-center justify-center p-6 z-50"
      style={{ background: "rgba(0,0,0,0.55)" }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-xl p-6"
        style={{ background: COLORS.ink, border: `1px solid ${COLORS.line}` }}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="font-display text-lg">{title}</div>
          <button onClick={onClose}>
            <X size={16} color={COLORS.parchmentDim} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function ModalActions({ onCancel, onSave, saveLabel }) {
  return (
    <div className="flex gap-2 mt-4">
      <button
        onClick={onCancel}
        className="flex-1 py-2.5 rounded-lg text-sm"
        style={{ border: `1px solid ${COLORS.line}`, color: COLORS.parchmentDim }}
      >
        Cancel
      </button>
      <button onClick={onSave} className="flex-1 py-2.5 rounded-lg text-sm" style={{ background: COLORS.plum, color: COLORS.parchment }}>
        {saveLabel}
      </button>
    </div>
  );
}

function AppointmentModal({ slot, services, clients, onClose, onSave }) {
  const [serviceId, setServiceId] = useState(services[0]?.id || "");
  const [clientId, setClientId] = useState(clients[0]?.id || "");

  return (
    <Modal title={`New booking · ${slot.time}`} onClose={onClose}>
      <Field label="Client">
        <select style={inputStyle} value={clientId} onChange={(e) => setClientId(e.target.value)}>
          {clients.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Service">
        <select style={inputStyle} value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
          {services.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </Field>
      <ModalActions
        onCancel={onClose}
        saveLabel="Book appointment"
        onSave={() =>
          onSave({
            date: slot.date,
            time: slot.time,
            staffId: slot.staffId,
            serviceId,
            clientId,
          })
        }
      />
    </Modal>
  );
}
