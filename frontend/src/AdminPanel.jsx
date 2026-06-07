import { useState, useEffect, createContext, useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import { Layers, Image, FileText, Settings, LogOut, Plus, Trash2, Pencil, ArrowLeft, Save, Building2, Columns3, Frame } from 'lucide-react'

const API = '/api'
const AuthCtx = createContext()

function useAuth() { return useContext(AuthCtx) }

function authHeaders(token) { return { Authorization: `Token ${token}` } }

async function apiFetch(path, token, opts = {}) {
  const headers = { ...authHeaders(token) }
  if (!(opts.body instanceof FormData)) headers['Content-Type'] = 'application/json'
  const res = await fetch(`${API}${path}`, { ...opts, headers: { ...headers, ...opts.headers } })
  if (res.status === 401) throw new Error('auth')
  if (res.status === 204) return null
  return res.json()
}

/* ═══ Auth Provider ═══ */
export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('admin_token'))
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    if (!token) { setChecking(false); return }
    fetch(`${API}/auth/check/`, { headers: authHeaders(token) })
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(u => { setUser(u); setChecking(false) })
      .catch(() => { setToken(null); localStorage.removeItem('admin_token'); setChecking(false) })
  }, [token])

  const login = async (username, password) => {
    const res = await fetch(`${API}/auth/login/`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    })
    const data = await res.json()
    if (data.token) { setToken(data.token); localStorage.setItem('admin_token', data.token); setUser({ username: data.username }) }
    return data
  }
  const logout = () => { setToken(null); setUser(null); localStorage.removeItem('admin_token') }

  if (checking) return <div className="empty-state">Проверка авторизации...</div>
  return <AuthCtx.Provider value={{ token, user, login, logout }}>{children}</AuthCtx.Provider>
}

/* ═══ Login Page ═══ */
function LoginPage() {
  const { login } = useAuth()
  const [u, setU] = useState('')
  const [p, setP] = useState('')
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault(); setErr(''); setLoading(true)
    const res = await login(u, p)
    if (res.error) { setErr(res.error); setLoading(false) }
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      backgroundColor: 'var(--paper)',
      backgroundImage: "radial-gradient(ellipse 60% 50% at 50% 0%, rgba(168,133,44,0.12), transparent 60%), url('/bg-military.svg')",
      backgroundSize: 'cover, 800px 800px', backgroundRepeat: 'no-repeat, repeat'
    }}>
      <div className="adm-card" style={{ width: '100%', maxWidth: 380, padding: '40px 36px', textAlign: 'center' }}>
        <div style={{ marginBottom: 26 }}>
          <img src="/logo-square.png" alt="" style={{ height: 60, marginBottom: 12, borderRadius: 8, boxShadow: '0 3px 12px rgba(46,40,32,0.25)' }} />
          <h1 style={{ fontFamily: 'Oswald', fontSize: 22, color: 'var(--ink)' }}>Панель управления</h1>
          <p style={{ color: 'var(--ink-faint)', fontSize: 13, marginTop: 2 }}>Музей «Боевой славы»</p>
        </div>
        {err && <div style={{ background: '#f5e0e0', color: '#8a2c2b', padding: '10px 14px', borderRadius: 6, fontSize: 13, marginBottom: 16 }}>{err}</div>}
        <div>
          <input className="adm-input" style={{ marginBottom: 12 }} value={u} onChange={e => setU(e.target.value)} placeholder="Логин" />
          <input className="adm-input" style={{ marginBottom: 16 }} value={p} onChange={e => setP(e.target.value)} type="password" placeholder="Пароль" />
          <button className="adm-btn-primary" style={{ width: '100%' }} onClick={submit} disabled={loading}>{loading ? '...' : 'Войти'}</button>
        </div>
      </div>
    </div>
  )
}

/* ═══ Admin Layout ═══ */
const menuItems = [
  { key: 'floors', label: 'Этажи', icon: Layers },
  { key: 'expositions', label: 'Экспозиции', icon: Columns3 },
  { key: 'showcases', label: 'Витрины', icon: Frame },
  { key: 'exhibits', label: 'Экспонаты', icon: Image },
  { key: 'info', label: 'Инфо-страницы', icon: FileText },
  { key: 'settings', label: 'Настройки', icon: Settings },
]

function AdminLayout() {
  const { logout, user } = useAuth()
  const [page, setPage] = useState('floors')
  const nav = useNavigate()

  return (
    <div className="adm-layout">
      <aside className="adm-sidebar">
        <div className="adm-brand-box">
          <img src="/logo-square.png" alt="" className="adm-brand-logo" />
          <div className="adm-brand">Админ-панель</div>
          <div className="adm-brand-sub">{user?.username}</div>
        </div>
        <nav className="adm-nav">
          {menuItems.map(m => (
            <button key={m.key} onClick={() => setPage(m.key)} className={`adm-nav-item ${page === m.key ? 'active' : ''}`}>
              <m.icon size={18} /> {m.label}
            </button>
          ))}
        </nav>
        <div className="adm-side-foot">
          <button onClick={() => nav('/')} className="adm-side-btn" style={{ marginBottom: 4 }}><ArrowLeft size={16} /> Сайт посетителей</button>
          <button onClick={logout} className="adm-side-btn"><LogOut size={16} /> Выйти</button>
        </div>
      </aside>
      <main className="adm-main">
        {page === 'floors' && <CrudPage model="floors" title="Этажи" fields={floorFields} />}
        {page === 'expositions' && <CrudPage model="expositions" title="Экспозиции" fields={expoFields} />}
        {page === 'showcases' && <CrudPage model="showcases" title="Витрины" fields={showcaseFields} />}
        {page === 'exhibits' && <ExhibitsPage />}
        {page === 'info' && <InfoPagesPage />}
        {page === 'settings' && <SettingsPage />}
      </main>
    </div>
  )
}

/* ═══ Generic CRUD Page ═══ */
const floorFields = [
  { key: 'order', label: 'Порядок', type: 'number', w: '80px' },
  { key: 'name_kz', label: 'Название (қаз)', type: 'text' },
  { key: 'name_ru', label: 'Название (рус)', type: 'text' },
  { key: 'name_en', label: 'Название (eng)', type: 'text' },
  { key: 'is_published', label: 'Опубликован', type: 'checkbox' },
]
const expoFields = [
  { key: 'floor', label: 'Этаж', type: 'select', endpoint: '/admin/floors/', display: 'name_ru' },
  { key: 'order', label: 'Порядок', type: 'number', w: '80px' },
  { key: 'name_kz', label: 'Название (қаз)', type: 'text' },
  { key: 'name_ru', label: 'Название (рус)', type: 'text' },
  { key: 'name_en', label: 'Название (eng)', type: 'text' },
]
const showcaseFields = [
  { key: 'exposition', label: 'Экспозиция', type: 'select', endpoint: '/admin/expositions/', display: 'name_ru' },
  { key: 'order', label: 'Порядок', type: 'number', w: '80px' },
  { key: 'number', label: '№ витрины', type: 'text', w: '100px' },
  { key: 'name_kz', label: 'Название (қаз)', type: 'text' },
  { key: 'name_ru', label: 'Название (рус)', type: 'text' },
  { key: 'name_en', label: 'Название (eng)', type: 'text' },
]

function CrudPage({ model, title, fields }) {
  const { token } = useAuth()
  const [items, setItems] = useState([])
  const [editing, setEditing] = useState(null) // null=list, 'new'=create, id=edit
  const [form, setForm] = useState({})
  const [selects, setSelects] = useState({})

  const load = () => apiFetch(`/admin/${model}/`, token).then(setItems).catch(console.error)
  useEffect(() => { load() }, [model])

  // Load select options
  useEffect(() => {
    fields.filter(f => f.type === 'select').forEach(f => {
      apiFetch(f.endpoint, token).then(data => setSelects(s => ({ ...s, [f.key]: data }))).catch(() => {})
    })
  }, [model])

  const startNew = () => {
    const init = {}; fields.forEach(f => init[f.key] = f.type === 'checkbox' ? true : f.type === 'number' ? 0 : '')
    setForm(init); setEditing('new')
  }
  const startEdit = (item) => { setForm({ ...item }); setEditing(item.id) }
  const save = async () => {
    const method = editing === 'new' ? 'POST' : 'PUT'
    const path = editing === 'new' ? `/admin/${model}/` : `/admin/${model}/${editing}/`
    await apiFetch(path, token, { method, body: JSON.stringify(form) })
    setEditing(null); load()
  }
  const del = async (id) => {
    if (!confirm('Удалить?')) return
    await apiFetch(`/admin/${model}/${id}/`, token, { method: 'DELETE' })
    load()
  }

  if (editing !== null) {
    return (
      <div>
        <button onClick={() => setEditing(null)} className="adm-back"><ArrowLeft size={16} /> Назад к списку</button>
        <h2 className="adm-h2" style={{ marginBottom: 20 }}>{editing === 'new' ? 'Добавить' : 'Редактировать'}</h2>
        <div className="adm-card adm-card-pad">
          {fields.map(f => (
            <div key={f.key} style={{ marginBottom: 16 }}>
              <label className="adm-label">{f.label}</label>
              {f.type === 'checkbox' ? (
                <input type="checkbox" style={{ accentColor: 'var(--accent)', width: 18, height: 18 }} checked={!!form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.checked })} />
              ) : f.type === 'select' ? (
                <select className="adm-input" value={form[f.key] || ''} onChange={e => setForm({ ...form, [f.key]: Number(e.target.value) })}>
                  <option value="">— выберите —</option>
                  {(selects[f.key] || []).map(o => <option key={o.id} value={o.id}>{o[f.display]}</option>)}
                </select>
              ) : f.type === 'textarea' ? (
                <textarea className="adm-input" style={{ minHeight: 120 }} value={form[f.key] || ''} onChange={e => setForm({ ...form, [f.key]: e.target.value })} />
              ) : (
                <input className="adm-input" type={f.type} style={f.w ? { width: f.w } : undefined} value={form[f.key] ?? ''} onChange={e => setForm({ ...form, [f.key]: f.type === 'number' ? Number(e.target.value) : e.target.value })} />
              )}
            </div>
          ))}
          <button onClick={save} className="adm-btn-primary" style={{ marginTop: 6 }}><Save size={16} /> Сохранить</button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="adm-head-row">
        <h2 className="adm-h2">{title}</h2>
        <button onClick={startNew} className="adm-btn-primary"><Plus size={16} /> Добавить</button>
      </div>
      <div className="adm-card">
        <table className="adm-table">
          <thead>
            <tr>
              {fields.filter(f => f.type !== 'select').map(f => <th key={f.key}>{f.label}</th>)}
              <th>Действия</th>
            </tr>
          </thead>
          <tbody>
            {items.map(item => (
              <tr key={item.id}>
                {fields.filter(f => f.type !== 'select').map(f => (
                  <td key={f.key}>{f.type === 'checkbox' ? (item[f.key] ? <span className="adm-check-yes">✓</span> : '—') : item[f.key]}</td>
                ))}
                <td>
                  <button onClick={() => startEdit(item)} className="adm-icon-btn"><Pencil size={15} /></button>
                  <button onClick={() => del(item.id)} className="adm-icon-btn adm-icon-del"><Trash2 size={15} /></button>
                </td>
              </tr>
            ))}
            {!items.length && <tr><td colSpan={99} style={{ textAlign: 'center', color: 'var(--ink-faint)', fontStyle: 'italic', padding: '28px' }}>Пока пусто</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}

/* ═══ Exhibits (with image upload) ═══ */
function ExhibitsPage() {
  const { token } = useAuth()
  const [items, setItems] = useState([])
  const [showcases, setShowcases] = useState([])
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({})
  const [imageFile, setImageFile] = useState(null)

  const load = () => {
    apiFetch('/admin/exhibits/', token).then(setItems).catch(console.error)
    apiFetch('/admin/showcases/', token).then(setShowcases).catch(console.error)
  }
  useEffect(() => { load() }, [])

  const startNew = () => { setForm({ showcase: '', order: 0, title_kz: '', title_ru: '', title_en: '', text_kz: '', text_ru: '', text_en: '' }); setImageFile(null); setEditing('new') }
  const startEdit = (item) => { setForm({ ...item }); setImageFile(null); setEditing(item.id) }

  const save = async () => {
    const fd = new FormData()
    Object.entries(form).forEach(([k, v]) => { if (k !== 'image' && k !== 'showcase_name') fd.append(k, v ?? '') })
    if (imageFile) fd.append('image', imageFile)
    const method = editing === 'new' ? 'POST' : 'PUT'
    const path = editing === 'new' ? '/admin/exhibits/' : `/admin/exhibits/${editing}/`
    await fetch(`${API}${path}`, { method, headers: authHeaders(token), body: fd })
    setEditing(null); load()
  }
  const del = async (id) => { if (!confirm('Удалить?')) return; await apiFetch(`/admin/exhibits/${id}/`, token, { method: 'DELETE' }); load() }

  if (editing !== null) {
    return (
      <div>
        <button onClick={() => setEditing(null)} className="adm-back"><ArrowLeft size={16} /> Назад</button>
        <h2 className="adm-h2" style={{ marginBottom: 20 }}>{editing === 'new' ? 'Добавить экспонат' : 'Редактировать'}</h2>
        <div className="adm-card adm-card-pad">
          <div style={{ marginBottom: 16 }}>
            <label className="adm-label">Витрина</label>
            <select className="adm-input" value={form.showcase || ''} onChange={e => setForm({ ...form, showcase: Number(e.target.value) })}>
              <option value="">— выберите —</option>
              {showcases.map(s => <option key={s.id} value={s.id}>{s.name_ru}</option>)}
            </select>
          </div>
          <div style={{ marginBottom: 16 }}>
            <label className="adm-label">Порядок</label>
            <input className="adm-input" type="number" style={{ width: 80 }} value={form.order ?? 0} onChange={e => setForm({ ...form, order: Number(e.target.value) })} />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label className="adm-label">Фотография</label>
            {form.image && !imageFile && <img src={form.image} alt="" style={{ maxHeight: 120, borderRadius: 6, marginBottom: 8, display: 'block', border: '1px solid var(--line)', boxShadow: '0 4px 12px rgba(46,40,32,0.15)' }} />}
            <input type="file" accept="image/*" onChange={e => setImageFile(e.target.files[0])} />
          </div>
          {[['title_kz', 'Заголовок (қаз)'], ['title_ru', 'Заголовок (рус)'], ['title_en', 'Заголовок (eng)']].map(([k, l]) => (
            <div key={k} style={{ marginBottom: 16 }}>
              <label className="adm-label">{l}</label>
              <input className="adm-input" type="text" value={form[k] || ''} onChange={e => setForm({ ...form, [k]: e.target.value })} />
            </div>
          ))}
          {[['text_kz', 'Текст (қаз)'], ['text_ru', 'Текст (рус)'], ['text_en', 'Текст (eng)']].map(([k, l]) => (
            <div key={k} style={{ marginBottom: 16 }}>
              <label className="adm-label">{l}</label>
              <textarea className="adm-input" style={{ minHeight: 120 }} value={form[k] || ''} onChange={e => setForm({ ...form, [k]: e.target.value })} />
            </div>
          ))}
          <button onClick={save} className="adm-btn-primary" style={{ marginTop: 6 }}><Save size={16} /> Сохранить</button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="adm-head-row">
        <h2 className="adm-h2">Экспонаты</h2>
        <button onClick={startNew} className="adm-btn-primary"><Plus size={16} /> Добавить</button>
      </div>
      <div className="adm-card">
        <table className="adm-table">
          <thead><tr>
            <th>Фото</th><th>Заголовок</th><th>Витрина</th><th>Действия</th>
          </tr></thead>
          <tbody>
            {items.map(item => (
              <tr key={item.id}>
                <td>{item.image ? <img src={item.image} alt="" style={{ height: 42, borderRadius: 4, border: '1px solid var(--line)' }} /> : <Building2 size={20} color="var(--ink-faint)" />}</td>
                <td>{item.title_ru || item.title_kz || '—'}</td>
                <td>{item.showcase_name || `#${item.showcase}`}</td>
                <td>
                  <button onClick={() => startEdit(item)} className="adm-icon-btn"><Pencil size={15} /></button>
                  <button onClick={() => del(item.id)} className="adm-icon-btn adm-icon-del"><Trash2 size={15} /></button>
                </td>
              </tr>
            ))}
            {!items.length && <tr><td colSpan={99} style={{ textAlign: 'center', color: 'var(--ink-faint)', fontStyle: 'italic', padding: '28px' }}>Пока пусто</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}

/* ═══ Info Pages ═══ */
function InfoPagesPage() {
  const { token } = useAuth()
  const [pages, setPages] = useState([])
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({})
  const load = () => apiFetch('/admin/info-pages/', token).then(setPages).catch(console.error)
  useEffect(() => { load() }, [])

  const startEdit = (p) => { setForm({ ...p }); setEditing(p.id) }
  const save = async () => { await apiFetch(`/admin/info-pages/${editing}/`, token, { method: 'PUT', body: JSON.stringify(form) }); setEditing(null); load() }

  if (editing) return (
    <div>
      <button onClick={() => setEditing(null)} className="adm-back"><ArrowLeft size={16} /> Назад</button>
      <h2 className="adm-h2" style={{ marginBottom: 20 }}>Редактировать: {form.slug}</h2>
      <div className="adm-card adm-card-pad">
        {[['title_kz','Заголовок (қаз)'],['title_ru','Заголовок (рус)'],['title_en','Заголовок (eng)']].map(([k,l]) => (
          <div key={k} style={{ marginBottom: 16 }}><label className="adm-label">{l}</label><input className="adm-input" value={form[k]||''} onChange={e => setForm({...form,[k]:e.target.value})}/></div>
        ))}
        {[['content_kz','Содержание (қаз)'],['content_ru','Содержание (рус)'],['content_en','Содержание (eng)']].map(([k,l]) => (
          <div key={k} style={{ marginBottom: 16 }}><label className="adm-label">{l}</label><textarea className="adm-input" style={{ minHeight: 140 }} value={form[k]||''} onChange={e => setForm({...form,[k]:e.target.value})}/></div>
        ))}
        <button onClick={save} className="adm-btn-primary" style={{ marginTop: 6 }}><Save size={16} /> Сохранить</button>
      </div>
    </div>
  )

  return (
    <div>
      <h2 className="adm-h2" style={{ marginBottom: 20 }}>Инфо-страницы</h2>
      <div className="grid grid-2">
        {pages.map(p => (
          <div key={p.id} className="tile" style={{ cursor: 'pointer' }} onClick={() => startEdit(p)}>
            <div className="tile-name">{p.title_ru || p.slug}</div>
            <div className="tile-meta">{p.slug}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ═══ Settings ═══ */
function SettingsPage() {
  const { token } = useAuth()
  const [form, setForm] = useState({})
  const [logoSq, setLogoSq] = useState(null)
  const [logoRd, setLogoRd] = useState(null)
  const [saved, setSaved] = useState(false)

  useEffect(() => { apiFetch('/admin/settings/', token).then(setForm).catch(console.error) }, [])

  const save = async () => {
    const fd = new FormData()
    ;['site_title_kz','site_title_ru','site_title_en','primary_color','accent_color'].forEach(k => fd.append(k, form[k] || ''))
    if (logoSq) fd.append('logo_square', logoSq)
    if (logoRd) fd.append('logo_round', logoRd)
    await fetch(`${API}/admin/settings/`, { method: 'PUT', headers: authHeaders(token), body: fd })
    setSaved(true); setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div>
      <h2 className="adm-h2" style={{ marginBottom: 20 }}>Настройки сайта</h2>
      <div className="adm-card adm-card-pad" style={{ maxWidth: 620 }}>
        {[['site_title_kz','Название сайта (қаз)'],['site_title_ru','Название сайта (рус)'],['site_title_en','Название сайта (eng)']].map(([k,l]) => (
          <div key={k} style={{ marginBottom: 16 }}><label className="adm-label">{l}</label><input className="adm-input" value={form[k]||''} onChange={e => setForm({...form,[k]:e.target.value})}/></div>
        ))}
        <div style={{ display: 'flex', gap: 24, marginBottom: 18 }}>
          <div><label className="adm-label">Основной цвет (фон)</label><input type="color" style={colorInput} value={form.primary_color||'#ece3d0'} onChange={e => setForm({...form,primary_color:e.target.value})} /></div>
          <div><label className="adm-label">Акцентный цвет</label><input type="color" style={colorInput} value={form.accent_color||'#6b6233'} onChange={e => setForm({...form,accent_color:e.target.value})} /></div>
        </div>
        <div style={{ display: 'flex', gap: 24, marginBottom: 20, flexWrap: 'wrap' }}>
          <div>
            <label className="adm-label">Квадратный логотип</label>
            {form.logo_square && <img src={form.logo_square} alt="" style={{ height: 60, display: 'block', marginBottom: 8, borderRadius: 6 }} />}
            <input type="file" accept="image/*" onChange={e => setLogoSq(e.target.files[0])} />
          </div>
          <div>
            <label className="adm-label">Круглый логотип</label>
            {form.logo_round && <img src={form.logo_round} alt="" style={{ height: 60, display: 'block', marginBottom: 8, borderRadius: '50%' }} />}
            <input type="file" accept="image/*" onChange={e => setLogoRd(e.target.files[0])} />
          </div>
        </div>
        <button onClick={save} className="adm-btn-primary"><Save size={16} /> Сохранить</button>
        {saved && <span style={{ color: 'var(--accent)', marginLeft: 14, fontFamily: 'Oswald', fontSize: 13, fontWeight: 600 }}>✓ Сохранено!</span>}
      </div>
    </div>
  )
}
const colorInput = { width: 46, height: 34, border: '1px solid var(--line)', borderRadius: 6, cursor: 'pointer', background: 'var(--paper-light)', padding: 2 }

/* ═══ Main Export ═══ */
export default function AdminPanel() {
  const { user } = useAuth()
  if (!user) return <LoginPage />
  return <AdminLayout />
}
