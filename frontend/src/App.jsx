import { useEffect, useMemo, useState } from "react";
import { Scissors, CalendarDays, Users, CircleDollarSign, RefreshCw, Clock3, AlertCircle } from "lucide-react";

const API = import.meta.env.VITE_API_URL || "";

function money(value) {
  return Number(value || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export default function App() {
  const [appointments, setAppointments] = useState([]);
  const [barbers, setBarbers] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true); setError("");
    try {
      const [a, b, s] = await Promise.all([
        fetch(`${API}/api/appointments`), fetch(`${API}/api/catalog/barbers`), fetch(`${API}/api/catalog/services`)
      ]);
      if (![a,b,s].every(r => r.ok)) throw new Error("Não foi possível carregar os dados da API.");
      setAppointments(await a.json()); setBarbers(await b.json()); setServices(await s.json());
    } catch (e) { setError(e.message || "Erro ao conectar com a API."); }
    finally { setLoading(false); }
  }

  useEffect(() => { load(); }, []);
  const pending = useMemo(() => appointments.filter(a => a.status === "pending").length, [appointments]);
  const confirmed = useMemo(() => appointments.filter(a => a.status === "confirmed").length, [appointments]);

  return <main className="shell">
    <header className="topbar">
      <div className="brand"><div className="brand-mark"><Scissors size={25}/></div><div><p className="eyebrow">LOPES BOT · PAINEL ADMINISTRATIVO</p><h1>BARBEARIA <span>LOPES</span></h1></div></div>
      <button className="refresh" onClick={load}><RefreshCw size={16}/> Atualizar</button>
    </header>
    <section className="welcome"><div><p className="eyebrow gold">GESTÃO INTELIGENTE</p><h2>Seu negócio, <em>em ordem.</em></h2><p>Visão geral dos agendamentos e da operação.</p></div><div className="welcome-icon"><Scissors size={54}/></div></section>
    {error && <div className="alert"><AlertCircle size={18}/>{error}</div>}
    <section className="stats">
      <article className="stat"><span className="stat-icon"><CalendarDays/></span><div><small>Agendamentos</small><strong>{appointments.length}</strong></div></article>
      <article className="stat"><span className="stat-icon"><Clock3/></span><div><small>Pendentes no piloto</small><strong>{pending}</strong></div></article>
      <article className="stat"><span className="stat-icon"><Users/></span><div><small>Barbeiros ativos</small><strong>{barbers.length}</strong></div></article>
      <article className="stat"><span className="stat-icon"><CircleDollarSign/></span><div><small>Serviços cadastrados</small><strong>{services.length}</strong></div></article>
    </section>
    <section className="content-grid">
      <article className="panel"><div className="panel-heading"><div><p className="eyebrow gold">AGENDA</p><h3>Últimos agendamentos</h3></div><span className="count">{appointments.length}</span></div>
        {loading ? <p className="muted">Carregando...</p> : appointments.length === 0 ? <div className="empty"><CalendarDays size={28}/><p>Nenhum agendamento por enquanto.</p></div> :
          <div className="table-wrap"><table><thead><tr><th>Cliente</th><th>Serviço</th><th>Barbeiro</th><th>Data</th><th>Status</th></tr></thead><tbody>{appointments.map(a => <tr key={a.id}><td><strong>{a.customer_name}</strong><small>{a.customer_phone}</small></td><td>{a.service_name}<small>{money(a.service_price)}</small></td><td>{a.barber_name}</td><td>{new Date(a.starts_at).toLocaleString("pt-BR")}</td><td><span className={`status ${a.status}`}>{a.status === "pending" ? "Pendente" : a.status === "cancelled" ? "Cancelado" : a.status}</span></td></tr>)}</tbody></table></div>}
      </article>
      <aside className="panel side-panel"><p className="eyebrow gold">EQUIPE</p><h3>Nossos barbeiros</h3>{barbers.map(b => <div className="person" key={b.id}><span className="avatar">{b.name.charAt(0)}</span><div><strong>{b.name}</strong><small>Barbeiro</small></div><i/></div>)}<div className="line"/><p className="eyebrow gold">SERVIÇOS</p><h3>Catálogo</h3>{services.map(s => <div className="service" key={s.id}><span>{s.name}<small>{s.duration_minutes} min</small></span><strong>{money(s.price)}</strong></div>)}</aside>
    </section>
    <footer><span>BARBEARIA LOPES</span><span>LOPES BOT · MVP 0.3</span></footer>
    <p className="pilot-note"><AlertCircle size={15}/> Ambiente de piloto: todos os novos agendamentos ficam pendentes e precisam ser conferidos manualmente no AppBarber.</p>
  </main>;
}
