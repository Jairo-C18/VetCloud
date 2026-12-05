import Link from "next/link";

const features = [["01", "Operación centralizada", "Pacientes, tutores, agenda e historias clínicas en un mismo espacio."], ["02", "Decisiones con datos", "Métricas de atención, inventario y facturación para gestionar mejor."], ["03", "Cada clínica en su espacio", "Los equipos trabajan dentro de su clínica con accesos según su responsabilidad."]];
const plans = [["Free", "S/ 0", "Para conocer VetCloud", ["Pacientes y tutores", "Agenda básica", "Dashboard operativo"]], ["Basic", "S/ 29", "Para consultorios pequeños", ["Todo lo de Free", "Historias clínicas", "Inventario y facturación"]], ["Pro", "S/ 69", "Para clínicas en crecimiento", ["Todo lo de Basic", "Reportes avanzados", "Soporte prioritario"]]] as const;
export default function HomePage() {
  return <main className="vc-public">
    <nav className="vc-nav">
      <Link href="/" className="vc-logo"><span className="vc-logo-mark">✚</span>Vet<em>Cloud</em></Link>
      <div className="vc-nav-links">
        <a href="#funcionalidades">Funcionalidades</a>
        <a href="#planes">Planes</a>
        <Link href="/ingresar">Ingresar</Link>
        <Link className="vc-nav-cta" href="/registrarse">Crear cuenta</Link>
      </div>
    </nav>
    <section className="vc-hero">
      <div>
        <p className="vc-kicker">GESTIÓN VETERINARIA PARA CLÍNICAS MODERNAS</p>
        <h1>Tu clínica, más clara. <span>Tu equipo, más cerca.</span></h1>
        <p className="vc-hero-copy">VetCloud organiza la atención veterinaria en una plataforma simple para que puedas cuidar mejor a tus pacientes y administrar tu clínica con información útil.</p>
        <div className="vc-actions">
          <Link className="vc-btn vc-btn-primary" href="/registrarse">Crear mi clínica</Link>
          <a className="vc-btn vc-btn-secondary" href="#planes">Ver planes</a>
        </div>
      </div>
      <div className="vc-hero-panel">
        <div className="vc-panel-top"><strong>Resumen de tu clínica</strong><span className="vc-online">Todo en orden</span></div>
        <div className="vc-metric-grid">
          <div className="vc-metric"><small>Pacientes activos</small><strong>248</strong></div>
          <div className="vc-metric"><small>Citas de hoy</small><strong>18</strong></div>
          <div className="vc-metric"><small>Atenciones del mes</small><strong>126</strong></div>
          <div className="vc-metric"><small>Stock disponible</small><strong>94%</strong></div>
        </div>
        <div className="vc-bars">
          <small>Actividad de la clínica</small>
          <div className="vc-bar"><i style={{ width: "82%" }} /></div>
          <div className="vc-bar"><i style={{ width: "64%" }} /></div>
          <div className="vc-bar"><i style={{ width: "91%" }} /></div>
        </div>
      </div>
    </section>
    <section id="funcionalidades" className="vc-section">
      <div className="vc-section-heading">
        <p className="vc-kicker">UNA PLATAFORMA, TODA LA OPERACIÓN</p>
        <h2>Lo esencial para trabajar con tranquilidad</h2>
        <p>Diseñado para consultorios y clínicas veterinarias que necesitan orden, seguimiento y una experiencia más profesional.</p>
      </div>
      <div className="vc-features">{features.map(([number, title, text]) => <article className="vc-feature" key={number}>
        <span className="vc-feature-icon">{number}</span><h3>{title}</h3><p>{text}</p>
      </article>)}</div>
    </section>
    <section id="planes" className="vc-section">
      <div className="vc-section-heading">
        <p className="vc-kicker">PLANES PARA CADA ETAPA</p>
        <h2>Empieza con el tamaño que necesitas</h2>
        <p>Encuentra las herramientas para tu clínica y escala cuando lo necesites.</p>
      </div>
      <div className="vc-plans">{plans.map(([name, price, description, items], index) => <article className={`vc-plan ${index === 2 ? "featured" : ""}`} key={name}>
        {index === 2 && <span className="vc-plan-badge">MÁS ELEGIDO</span>}
        <h3>{name}</h3><div className="vc-price">{price}<small>/mes</small></div><p>{description}</p>
        <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
        <Link className="vc-btn vc-btn-primary" href={`/registrarse?plan=${name.toLowerCase()}`}>Elegir plan</Link>
      </article>)}</div>
    </section>
    <footer className="vc-footer">
      <Link href="/" className="vc-logo"><span className="vc-logo-mark">✚</span>Vet<em>Cloud</em></Link>
      <small>Gestión veterinaria para equipos que cuidan mejor.</small>
      <small>© 2026 VetCloud · +51 947 538 078</small>
    </footer>
  </main>;
}
