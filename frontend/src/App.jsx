import { useState, useEffect } from 'react'
import { Routes, Route, Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Menu, X, Building2, Info, Phone, Layers } from 'lucide-react'
import { api, L } from './api'
import AdminPanel, { AuthProvider } from './AdminPanel'

const LANGS = [['kz', 'Қаз'], ['ru', 'Рус'], ['en', 'Eng']]

const UI = {
  kz: { home: 'Басты бет', about: 'Музей туралы', contacts: 'Байланыс', floors: 'Қабаттар',
        welcome: 'Музейге қош келдіңіз! Витрина алдындағы QR кодты сканерлеп, толық ақпарат алыңыз.',
        empty: 'Бұл бөлім әзірге толтырылуда.', back: 'Артқа' },
  ru: { home: 'Главная', about: 'О музее', contacts: 'Контакты', floors: 'Этажи',
        welcome: 'Добро пожаловать в музей! Сканируйте QR-код у витрины, чтобы узнать подробнее.',
        empty: 'Этот раздел пока в наполнении.', back: 'Назад' },
  en: { home: 'Home', about: 'About', contacts: 'Contacts', floors: 'Floors',
        welcome: 'Welcome! Scan the QR code at a display case to learn more.',
        empty: 'This section is being filled in.', back: 'Back' },
}

/* ───── Sidebar Menu (выезжает слева) ───── */
function Sidebar({ open, onClose, lang, settings }) {
  const [floors, setFloors] = useState([])
  const navigate = useNavigate()
  const t = UI[lang]

  useEffect(() => { api.floors().then(setFloors).catch(() => {}) }, [])

  const go = (path) => { navigate(path); onClose() }
  const logoSq = settings?.logo_square || '/logo-square.png'

  return (
    <>
      <div className={`sidebar-overlay ${open ? 'open' : ''}`} onClick={onClose} />
      <div className={`sidebar ${open ? 'open' : ''}`}>
        <button className="sidebar-close" onClick={onClose}><X size={22} /></button>
        <div className="sidebar-header">
          <img src={logoSq} alt="" />
          <div>
            <div className="title">{settings ? L(settings, 'site_title', lang) : 'Жауынгерлік даңқ'}</div>
            <div className="sub">Алматы</div>
          </div>
        </div>
        <nav>
          <button onClick={() => go('/')}><Layers size={18} /> {t.home}</button>
          {floors.map(f => (
            <button key={f.id} onClick={() => go(`/floor/${f.id}`)}><Layers size={18} /> {L(f, 'name', lang)}</button>
          ))}
          <button onClick={() => go('/about')}><Info size={18} /> {t.about}</button>
          <button onClick={() => go('/contacts')}><Phone size={18} /> {t.contacts}</button>
        </nav>
      </div>
    </>
  )
}

/* ───── Header ───── */
function Header({ lang, setLang, settings }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()

  const logoSq = settings?.logo_square || '/logo-square.png'
  const logoRd = settings?.logo_round || '/logo-round.png'

  return (
    <>
      <header className="header">
        <div className="header-inner">
          <img src={logoSq} alt="Museum" className="logo-square" onClick={() => navigate('/')} />
          <div className="header-center">
            <div className="kz">{settings ? L(settings, 'site_title', lang) : 'Жауынгерлік даңқ'}</div>
            <div className="ru">МУЗЕЙ БОЕВОЙ СЛАВЫ · АЛМАТЫ</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="lang-switch">
              {LANGS.map(([k, label]) => (
                <button key={k} className={lang === k ? 'active' : ''} onClick={() => setLang(k)}>{label}</button>
              ))}
            </div>
            <img src={logoRd} alt="" className="logo-round" />
            <button onClick={() => setMenuOpen(true)} aria-label="Menu" style={{ background: 'none', border: 'none', color: 'var(--gold-pale)', display: 'flex', cursor: 'pointer' }}>
              <Menu size={24} />
            </button>
          </div>
        </div>
      </header>
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} lang={lang} settings={settings} />
    </>
  )
}

/* ───── Home ───── */
function Home({ lang }) {
  const [floors, setFloors] = useState([])
  const t = UI[lang]
  useEffect(() => { api.floors().then(setFloors).catch(() => {}) }, [])

  return (
    <div className="fade-in">
      <div className="hero">
        <div className="years">1941 <span className="star">★</span> 1945</div>
        <h1>{lang === 'kz' ? 'Қазақстанның Ұлы Отан соғысындағы үлесі'
            : lang === 'en' ? "Kazakhstan's contribution to the Great Patriotic War"
            : 'Вклад Казахстана в Великую Отечественную войну'}</h1>
        <p>{t.welcome}</p>
      </div>
      <div className="container" style={{ paddingTop: 0 }}>
        <div className="expo-heading">{t.floors}</div>
        <div className="grid grid-2">
          {floors.map(f => (
            <Link key={f.id} to={`/floor/${f.id}`} className="tile">
              <div className="tile-num">★ {L(f, 'name', lang).toUpperCase()}</div>
              <div className="tile-name">{L(f, 'name', lang)}</div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ───── Floor ───── */
function FloorPage({ lang }) {
  const { id } = useParams()
  const [floor, setFloor] = useState(null)
  const t = UI[lang]
  useEffect(() => { window.scrollTo(0, 0); api.floor(id).then(setFloor).catch(() => setFloor(false)) }, [id])

  if (floor === null) return <div className="empty-state">…</div>
  if (floor === false) return <div className="empty-state">{t.empty}</div>

  const hasContent = floor.expositions?.some(e => e.showcases?.length)

  return (
    <div className="container fade-in">
      <Link to="/" className="back-btn"><ArrowLeft size={15} /> {t.home}</Link>
      <h1 className="page-title">{L(floor, 'name', lang)}</h1>
      {!hasContent && <div className="empty-state">{t.empty}</div>}
      {floor.expositions?.map(expo => (
        <div key={expo.id}>
          {expo.showcases?.length > 0 && <div className="expo-heading">{L(expo, 'name', lang)}</div>}
          <div className="grid grid-2">
            {expo.showcases?.map(sc => (
              <Link key={sc.id} to={`/showcase/${sc.id}`} className="tile">
                {sc.number && <div className="tile-num">ВИТРИНА № {sc.number}</div>}
                <div className="tile-name">{L(sc, 'name', lang)}</div>
              </Link>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

/* ───── Showcase (витрина → кнопки экспонатов) ───── */
function ShowcasePage({ lang }) {
  const { id } = useParams()
  const [sc, setSc] = useState(null)
  const navigate = useNavigate()
  const t = UI[lang]
  useEffect(() => { window.scrollTo(0, 0); api.showcase(id).then(setSc).catch(() => setSc(false)) }, [id])

  if (sc === null) return <div className="empty-state">…</div>
  if (sc === false) return <div className="empty-state">{t.empty}</div>

  return (
    <div className="container fade-in">
      <button className="back-btn" onClick={() => navigate(-1)}><ArrowLeft size={15} /> {t.back}</button>
      {sc.number && <div className="tile-num" style={{ marginTop: 8 }}>ВИТРИНА № {sc.number}</div>}
      <h1 className="page-title">{L(sc, 'name', lang)}</h1>
      <div className="grid grid-3" style={{ marginTop: 24 }}>
        {sc.exhibits?.map(ex => (
          <Link key={ex.id} to={`/exhibit/${ex.id}`} className="tile exhibit-tile-btn">
            {ex.image
              ? <img src={ex.image} alt="" className="exhibit-thumb" />
              : <div className="exhibit-thumb-empty"><Building2 size={28} strokeWidth={1} /></div>}
            <div className="tile-name" style={{ fontSize: 15 }}>{L(ex, 'title', lang) || '—'}</div>
          </Link>
        ))}
        {!sc.exhibits?.length && <div className="empty-state" style={{ gridColumn: '1 / -1' }}>{t.empty}</div>}
      </div>
    </div>
  )
}

/* ───── Exhibit (отдельная страница: фото float left, текст обтекает) ───── */
function ExhibitPage({ lang }) {
  const { id } = useParams()
  const [ex, setEx] = useState(null)
  const navigate = useNavigate()
  const t = UI[lang]
  useEffect(() => { window.scrollTo(0, 0); api.exhibit(id).then(setEx).catch(() => setEx(false)) }, [id])

  if (ex === null) return <div className="empty-state">…</div>
  if (ex === false) return <div className="empty-state">{t.empty}</div>

  return (
    <div className="container fade-in">
      <button className="back-btn" onClick={() => navigate(-1)}><ArrowLeft size={15} /> {t.back}</button>
      <h1 className="page-title">{L(ex, 'title', lang)}</h1>
      <div className="exhibit-content" style={{ marginTop: 20 }}>
        {ex.image && <img src={ex.image} alt="" className="exhibit-img" />}
        <div className="exhibit-text">{L(ex, 'text', lang)}</div>
      </div>
    </div>
  )
}

/* ───── Info pages ───── */
function InfoPage({ lang, slug }) {
  const [page, setPage] = useState(null)
  const t = UI[lang]
  useEffect(() => { window.scrollTo(0, 0); api.info(slug).then(setPage).catch(() => setPage(false)) }, [slug])

  if (page === null) return <div className="empty-state">…</div>
  if (page === false) return <div className="empty-state">{t.empty}</div>

  return (
    <div className="container fade-in">
      <Link to="/" className="back-btn"><ArrowLeft size={15} /> {t.home}</Link>
      <h1 className="page-title">{L(page, 'title', lang)}</h1>
      <div className="info-content" style={{ marginTop: 18 }}>{L(page, 'content', lang)}</div>
    </div>
  )
}

/* ───── Footer ───── */
function Footer() {
  return <div className="footer">ҚР ҚК ҰӘПО · НВПЦ ВС РК · © 2026 · АЛМАТЫ</div>
}

/* ───── App ───── */
export default function App() {
  const [lang, setLang] = useState('kz')
  const [settings, setSettings] = useState(null)

  useEffect(() => { api.settings().then(setSettings).catch(() => {}) }, [])

  if (window.location.pathname.startsWith('/admin-panel')) {
    return <AuthProvider><Routes><Route path="/admin-panel/*" element={<AdminPanel />} /></Routes></AuthProvider>
  }

  return (
    <>
      <Header lang={lang} setLang={setLang} settings={settings} />
      <Routes>
        <Route path="/" element={<Home lang={lang} />} />
        <Route path="/floor/:id" element={<FloorPage lang={lang} />} />
        <Route path="/showcase/:id" element={<ShowcasePage lang={lang} />} />
        <Route path="/exhibit/:id" element={<ExhibitPage lang={lang} />} />
        <Route path="/about" element={<InfoPage lang={lang} slug="about" />} />
        <Route path="/contacts" element={<InfoPage lang={lang} slug="contacts" />} />
      </Routes>
      <Footer />
    </>
  )
}
