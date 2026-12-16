import { useEffect, useMemo, useState } from "react";
import {
  Scissors, CalendarDays, Users, CircleDollarSign, RefreshCw, Clock3,
  AlertCircle, Search, ChevronDown, ArrowUpRight, LayoutDashboard,
  CalendarCheck, UserRound, Settings2, Sparkles, Menu, X, CheckCircle2,
  XCircle, Timer, Phone, MoreHorizontal
} from "lucide-react";

const API = import.meta.env.VITE_API_URL || "";

const money = (value) => Number(value || 0).toLocaleString("pt-BR", {
  style: "currency", currency: "BRL"
});

const statusLabels = {
  pending: "Pendente",
  confirmed: "Confirmado",
  cancelled: "Cancelado",
  completed: "Concluído"
};

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("pt-BR", {
    day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit"
  }).replace(".", "");
}

function initials(name = "") {
  return name.trim().split(/\s+/).slice(0, 2).map(part => part[0] || "").join("").toUpperCase() || "—";
}

export default function App() {
  const [appointments, setAppointments] = useState([]);
  const [barbers, setBarbers] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [menuOpen, setMenuOpen] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [a, b, s] = await Promise.all([
        fetch(`${API}/api/appointments`),
        fetch(`${API}/api/catalog/barbers`),
        fetch(`${API}/api/catalog/services`)
      ]);
      if (![a, b, s].every(response => response.ok)) {
        throw new Error("Não foi possível carregar os dados da API.");
      }
      const [appointmentsData, barbersData, servicesData] = await Promise.all([
        a.json(), b.json(), s.json()
      ]);
      if (!Array.isArray(appointmentsData) || !Array.isArray(barbersData) || !Array.isArray(servicesData)) {
        throw new Error("A API respondeu em um formato inesperado. Confira os dados do servidor.");
      }
      setAppointments(appointmentsData);
      setBarbers(barbersData);
      setServices(servicesData);
      setLastUpdated(new Date());
    } catch (e) {
      setError(e.message || "Erro ao conectar com a API.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  const pending = appointments.filter(a => a.status === "pending").length;
  const confirmed = appointments.filter(a => a.status === "confirmed").length;
  const filteredAppointments = useMemo(() => {
    const term = query.trim().toLocaleLowerCase("pt-BR");
    return appointments.filter(a => {
      const matchesFilter = filter === "all" || a.status === filter;
      const haystack = [a.customer_name, a.customer_phone, a.service_name, a.barber_name]
        .filter(Boolean).join(" ").toLocaleLowerCase("pt-BR");
      return matchesFilter && (!term || haystack.includes(term));
    });
  }, [appointments, filter, query]);

  const today = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long", day: "2-digit", month: "long", year: "numeric"
  }).format(new Date());

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <div className="brand-symbol"><Scissors size={22} strokeWidth={1.8} /></div>
          <div className="brand-copy"><strong>LOPES<span>.</span></strong><small>BARBEARIA & ESTILO</small></div>
          <button className="mobile-close" onClick={() => setMenuOpen(false)} aria-label="Fechar menu"><X size={19}/></button>
        </div>

        <div className="sidebar-label">MENU PRINCIPAL</div>
        <nav className="side-nav">
          <a className="nav-link active" href="#overview" onClick={() => setMenuOpen(false)}><LayoutDashboard size={18}/> Visão geral</a>
          <a className="nav-link" href="#appointments" onClick={() => setMenuOpen(false)}><CalendarCheck size={18}/> Agendamentos <span className="nav-count">{pending}</span></a>
          <a className="nav-link" href="#team" onClick={() => setMenuOpen(false)}><UserRound size={18}/> Equipe</a>
          <a className="nav-link" href="#services" onClick={() => setMenuOpen(false)}><Scissors size={18}/> Serviços</a>
        </nav>

        <div className="sidebar-bottom">
          <div className="assistant-card">
            <div className="assistant-icon"><Sparkles size={17}/></div>
            <strong>Lopes Bot</strong>
            <p>Assistente de atendimento da barbearia.</p>
            <span className="pilot-chip"><i/> PILOTO ATIVO</span>
          </div>
          <div className="sidebar-user">
            <div className="user-avatar">BL</div>
            <div><strong>Barbearia Lopes</strong><small>Painel administrativo</small></div>
            <MoreHorizontal size={18}/>
          </div>
        </div>
      </aside>

      {menuOpen && <button className="sidebar-scrim" onClick={() => setMenuOpen(false)} aria-label="Fechar menu"/>}

      <main className="main-area" id="overview">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mobile-menu" onClick={() => setMenuOpen(true)} aria-label="Abrir menu"><Menu size={21}/></button>
            <div><span className="breadcrumb">PAINEL <b>/</b> VISÃO GERAL</span><p className="top-date">{today}</p></div>
          </div>
          <div className="topbar-actions">
            <span className="system-status"><i/> Sistema operacional</span>
            <button className="refresh-button" onClick={load} disabled={loading}><RefreshCw size={15} className={loading ? "spin" : ""}/><span>{loading ? "Atualizando" : "Atualizar dados"}</span></button>
            <div className="top-avatar">BL</div>
          </div>
        </header>

        <div className="page-content">
          <section className="welcome-panel">
            <div className="welcome-copy">
              <div className="welcome-kicker"><span/> CENTRAL DE OPERAÇÕES</div>
              <h1>Bom trabalho.<br/><em>Vamos cuidar do negócio.</em></h1>
              <p>Acompanhe a rotina da Barbearia Lopes em um só lugar.</p>
            </div>
            <div className="welcome-art" aria-hidden="true">
              <div className="art-ring ring-one"/><div className="art-ring ring-two"/>
              <div className="art-monogram">L<span>.</span></div>
              <div className="art-caption">LOPES<br/>BARBEARIA</div>
            </div>
            <div className="welcome-footer"><span><CalendarDays size={14}/> AGENDA E OPERAÇÃO</span><span>LOPES BOT <b>·</b> 0.3</span></div>
          </section>

          {error && <div className="alert"><AlertCircle size={18}/><span>{error}</span><button onClick={load}>Tentar novamente</button></div>}

          <section className="section-block">
            <div className="section-heading"><div><span className="section-kicker">ACOMPANHAMENTO</span><h2>Resumo da operação</h2></div><span className="updated-label">{lastUpdated ? `Atualizado às ${lastUpdated.toLocaleTimeString("pt-BR", {hour:"2-digit",minute:"2-digit"})}` : "Aguardando dados"}</span></div>
            <div className="stats-grid">
              <article className="stat-card stat-featured"><div className="stat-top"><span className="stat-icon"><CalendarDays size={19}/></span><span className="stat-overline">TOTAL REGISTRADO</span><ArrowUpRight size={16} className="stat-arrow"/></div><strong>{loading ? "—" : appointments.length.toString().padStart(2, "0")}</strong><span className="stat-caption">Agendamentos no sistema</span></article>
              <article className="stat-card"><div className="stat-top"><span className="stat-icon"><Clock3 size={19}/></span><span className="stat-overline">ATENÇÃO</span></div><strong>{loading ? "—" : pending.toString().padStart(2, "0")}</strong><span className="stat-caption">Aguardando conferência</span></article>
              <article className="stat-card"><div className="stat-top"><span className="stat-icon"><CheckCircle2 size={19}/></span><span className="stat-overline">CONFIRMADOS</span></div><strong>{loading ? "—" : confirmed.toString().padStart(2, "0")}</strong><span className="stat-caption">Com status confirmado</span></article>
              <article className="stat-card"><div className="stat-top"><span className="stat-icon"><Users size={19}/></span><span className="stat-overline">TIME & CATÁLOGO</span></div><strong>{loading ? "—" : barbers.length.toString().padStart(2, "0")}</strong><span className="stat-caption">{services.length} serviços cadastrados</span></article>
            </div>
          </section>

          <section className="workspace-grid">
            <article className="surface appointments-panel" id="appointments">
              <div className="surface-heading">
                <div><span className="section-kicker">ROTINA DA BARBEARIA</span><h2>Agendamentos</h2><p>Consulte os pedidos recebidos pelo assistente.</p></div>
                <span className="total-pill">{appointments.length} registros</span>
              </div>
              <div className="table-toolbar">
                <div className="search-box"><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar cliente, serviço ou barbeiro..." /></div>
                <div className="filter-wrap">
                  <select value={filter} onChange={e => setFilter(e.target.value)} aria-label="Filtrar agendamentos">
                    <option value="all">Todos os status</option><option value="pending">Pendentes</option><option value="confirmed">Confirmados</option><option value="cancelled">Cancelados</option><option value="completed">Concluídos</option>
                  </select><ChevronDown size={14}/>
                </div>
              </div>
              {loading ? <div className="table-state"><span className="loader"/><p>Carregando agenda...</p></div> :
                filteredAppointments.length === 0 ? <div className="table-state"><CalendarDays size={27}/><strong>{appointments.length ? "Nenhum resultado encontrado" : "Sua agenda está livre por enquanto"}</strong><p>{appointments.length ? "Tente alterar a busca ou o filtro." : "Quando um cliente solicitar um horário, ele aparecerá aqui."}</p></div> :
                <div className="table-scroll"><table className="appointments-table"><thead><tr><th>CLIENTE</th><th>SERVIÇO</th><th>BARBEIRO</th><th>DATA E HORA</th><th>STATUS</th></tr></thead><tbody>
                  {filteredAppointments.map(a => <tr key={a.id}>
                    <td><div className="customer-cell"><span className="customer-avatar">{initials(a.customer_name)}</span><span><strong>{a.customer_name || "Cliente"}</strong><small>{a.customer_phone || "Telefone não informado"}</small></span></div></td>
                    <td><strong className="table-main">{a.service_name || "—"}</strong><small className="table-sub">{money(a.service_price)}</small></td>
                    <td><span className="barber-name">{a.barber_name || "A definir"}</span></td>
                    <td><span className="date-main">{formatDate(a.starts_at)}</span></td>
                    <td><span className={`status-badge ${a.status || "pending"}`}><i/>{statusLabels[a.status] || a.status || "Pendente"}</span></td>
                  </tr>)}
                </tbody></table></div>}
              <div className="table-footer"><span>Exibindo {filteredAppointments.length} de {appointments.length} agendamentos</span><span className="table-footnote"><Timer size={13}/> Atualize para buscar novos pedidos</span></div>
            </article>

            <aside className="right-column">
              <section className="surface team-panel" id="team">
                <div className="surface-heading compact"><div><span className="section-kicker">QUEM FAZ ACONTECER</span><h2>Equipe</h2></div><span className="small-count">{barbers.length}</span></div>
                {loading ? <p className="loading-copy">Carregando equipe...</p> : barbers.length === 0 ? <p className="empty-copy">Nenhum barbeiro cadastrado.</p> :
                  <div className="team-list">{barbers.map(b => <div className="team-member" key={b.id}><span className="team-avatar">{initials(b.name)}</span><span className="team-info"><strong>{b.name}</strong><small>Barbeiro</small></span><span className="member-dot" title="Cadastrado"/></div>)}</div>}
              </section>

              <section className="surface services-panel" id="services">
                <div className="surface-heading compact"><div><span className="section-kicker">MENU DE ATENDIMENTO</span><h2>Serviços</h2></div><span className="small-count">{services.length}</span></div>
                {loading ? <p className="loading-copy">Carregando serviços...</p> : services.length === 0 ? <p className="empty-copy">Nenhum serviço cadastrado.</p> :
                  <div className="service-list">{services.map(s => <div className="service-row" key={s.id}><span className="service-symbol"><Scissors size={15}/></span><span className="service-info"><strong>{s.name}</strong><small>{s.duration_minutes} min</small></span><strong className="service-price">{money(s.price)}</strong></div>)}</div>}
              </section>
            </aside>
          </section>

          <footer className="page-footer"><span>© {new Date().getFullYear()} BARBEARIA LOPES. TODOS OS DIREITOS RESERVADOS.</span><span>FEITO PARA CUIDAR DE CADA DETALHE <b>✦</b></span></footer>
          <div className="pilot-notice"><AlertCircle size={16}/><p><strong>Ambiente de piloto:</strong> os novos agendamentos permanecem pendentes e precisam ser conferidos manualmente no AppBarber. Este painel não confirma disponibilidade em tempo real.</p></div>
        </div>
      </main>
    </div>
  );
}
