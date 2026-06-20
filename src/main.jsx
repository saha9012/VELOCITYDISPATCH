import React, { useMemo } from "react"
import { createRoot } from "react-dom/client"
import Hyperspeed from "./components/Hyperspeed"
import "./styles.css"

const hyperspeedOptions = {
  distortion: "turbulentDistortion",
  length: 420,
  roadWidth: 10,
  lanesPerRoad: 4,
  fov: 90,
  speedUp: 2.4,
  colors: {
    roadColor: 0x080808,
    background: 0x000000,
    leftCars: [0xd856bf, 0x6750a2, 0xc247ac],
    rightCars: [0x03b3c3, 0x0e5ea5, 0x324555],
    sticks: 0x03b3c3,
  },
}

const routes = [
  ["Северный хаб", "14 мин", "стабильно", "stable"],
  ["Центр города", "8 мин", "приоритет", "priority"],
  ["Западный склад", "22 мин", "контроль", "watch"],
]

const cards = [
  ["Маршруты", "Активные направления, ETA и приоритеты доставки собраны в одном рабочем экране."],
  ["Автопарк", "Статусы машин, загрузка и задержки собраны в понятную панель."],
  ["Операции", "Смена маршрута, задержка или новый приоритет считываются без лишних переходов."],
  ["Развитие системы", "Следующий слой: карта рейсов, уведомления, кабинеты перевозчиков и история доставок."],
]

function App() {
  const timeline = useMemo(() => ["Заявка", "В пути", "Контроль", "Доставка"], [])

  return (
    <main className="page-shell">
      <div className="hyperspeed-background" aria-hidden="true">
        <Hyperspeed effectOptions={hyperspeedOptions} />
      </div>
      <div className="background-shade" />
      <div className="noise-layer" />

      <nav className="navbar">
        <a href="#top" className="brand">VELOCITY<span>DISPATCH</span></a>
        <div className="nav-links">
          <a href="#routes">Маршруты</a>
          <a href="#fleet">Автопарк</a>
          <a href="#value">Структура</a>
        </div>
        <a href="http://localhost:5174/Flare-Studio/" className="back-link">Портфолио</a>
      </nav>

      <section id="top" className="hero-section">
        <div className="hero-copy">
          <p className="eyebrow">Logistics control tower / Hyperspeed case</p>
          <h1>Диспетчерская панель для быстрых доставок и маршрутов.</h1>
          <p className="lead">
            Операционный продукт для логистики: живые маршруты, ETA, статусы
            автопарка и визуальный акцент на скорости.
          </p>
          <div className="hero-actions">
            <a href="#routes" className="button button-primary">Смотреть маршруты</a>
            <a href="#value" className="button button-secondary">Архитектура кейса</a>
          </div>
        </div>

        <aside className="dispatch-panel">
          <div className="panel-header">
            <div>
              <span>Диспетчерская</span>
              <strong>Активные рейсы</strong>
            </div>
            <b>97%</b>
          </div>
          <div className="route-list">
            {routes.map(([name, eta, status, tone]) => (
              <article key={name}>
                <span className={tone}>{status}</span>
                <strong>{name}</strong>
                <small>ETA {eta}</small>
              </article>
            ))}
          </div>
        </aside>
      </section>

      <section id="routes" className="dashboard-grid">
        <div className="panel map-panel">
          <div className="section-heading">
            <p>Routes</p>
            <h2>Маршруты в одном экране</h2>
          </div>
          <div className="route-map">
            <span className="node node-a" />
            <span className="node node-b" />
            <span className="node node-c" />
            <span className="route-line route-one" />
            <span className="route-line route-two" />
          </div>
        </div>

        <aside id="fleet" className="panel fleet-panel">
          <div className="section-heading">
            <p>Fleet</p>
            <h2>Состояние рейсов</h2>
          </div>
          <div className="fleet-metrics">
            <div><span>Активно</span><b>48</b></div>
            <div><span>Задержка</span><b>3</b></div>
            <div><span>Средний ETA</span><b>16м</b></div>
          </div>
        </aside>
      </section>

      <section id="value" className="value-section">
        <div className="section-heading">
          <p>Структура</p>
          <h2>От маршрута до доставки</h2>
        </div>
        <div className="timeline">
          {timeline.map((item, index) => (
            <article key={item}>
              <span>0{index + 1}</span>
              <strong>{item}</strong>
            </article>
          ))}
        </div>
        <div className="value-grid">
          {cards.map(([title, text]) => (
            <article key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}

createRoot(document.getElementById("root")).render(<App />)
