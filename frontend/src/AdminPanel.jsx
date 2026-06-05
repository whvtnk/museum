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
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--paper)' }}>
      <div style={{ background: 'var(--paper-card)', border: '1px solid var(--line)', borderRadius: 8, padding: '40px 36px', width: '100%', maxWidth: 380 }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <img src="/logo-square.png" alt="" style={{ height: 60, marginBottom: 12 }} />
          <h1 style={{ fontFamily: 'Oswald', fontSize: 22, color: 'var(--ink)' }}>Панель управления</h1>
          <p style={{ color: 'var(--ink-faint)', fontSize: 13 }}>Музей «Боевой славы»</p>
        </div>
        {err && <div style={{ background: '#f5e0e0', color: '#8a2c2b', padding: '10px 14px', borderRadius: 6, fontSize: 13, marginBottom: 16 }}>{err}</div>}
        <div>
          <input value={u} onChange={e => setU(e.target.value)} placeholder="Логин" style={inputStyle} />
          <input value={p} onChange={e => setP(e.target.value)} type="password" placeholder="Пароль" style={inputStyle} />
          <button onClick={submit} disabled={loading} style={btnPrimary}>{loading ? '...' : 'Войти'}</button>
        </div>
      </div>
    </div>
  )
}

const inputStyle = { display: 'block', width: '100%', padding: '12px 14px', border: '1px solid var(--line)', borderRadius: 6, fontSize: 15, fontFamily: 'PT Serif', marginBottom: 12, background: 'var(--paper)', color: 'var(--ink)', outline: 'none' }
const btnPrimary = { display: 'block', width: '100%', padding: '12px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 6, fontFamily: 'Oswald', fontSize: 15, fontWeight: 500, cursor: 'pointer' }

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
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <aside style={{ width: 240, background: 'var(--paper-card)', borderRight: '2px solid var(--accent)', padding: '20px 0', flexShrink: 0, display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '0 18px 20px', borderBottom: '1px solid var(--line)' }}>
          <img src="/logo-square.png" alt="" style={{ height: 40 }} />
          <div style={{ fontFamily: 'Oswald', fontSize: 14, color: 'var(--accent-deep)', marginTop: 8 }}>Админ-панель</div>
          <div style={{ fontSize: 12, color: 'var(--ink-faint)' }}>{user?.username}</div>
        </div>
        <nav style={{ flex: 1, padding: '12px 0' }}>
          {menuItems.map(m => (
            <button key={m.key} onClick={() => setPage(m.key)} style={{
              display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '11px 18px',
              background: page === m.key ? 'rgba(107,98,51,0.12)' : 'none',
              border: 'none', borderLeft: page === m.key ? '3px solid var(--accent)' : '3px solid transparent',
              fontFamily: 'Oswald', fontSize: 14, color: page === m.key ? 'var(--accent-deep)' : 'var(--ink-soft)',
              cursor: 'pointer', textAlign: 'left'
            }}>
              <m.icon size={18} /> {m.label}
            </button>
          ))}
        </nav>
        <div style={{ padding: '12px 18px', borderTop: '1px solid var(--line)' }}>
          <button onClick={() => nav('/')} style={{ ...sideBtn, marginBottom: 6 }}><ArrowLeft size={16} /> Сайт посетителей</button>
          <button onClick={logout} style={sideBtn}><LogOut size={16} /> Выйти</button>
        </div>
      </aside>
      <main style={{ flex: 1, padding: '28px 32px', background: 'var(--paper)', overflowY: 'auto' }}>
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
const sideBtn = { display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '8px 0', background: 'none', border: 'none', fontFamily: 'Oswald', fontSize: 13, color: 'var(--ink-faint)', cursor: 'pointer', textAlign: 'left' }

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
        <button onClick={() => setEditing(null)} style={{ ...sideBtn, marginBottom: 16 }}><ArrowLeft size={16} /> Назад к списку</button>
        <h2 style={{ fontFamily: 'Oswald', fontSize: 22, marginBottom: 20, color: 'var(--ink)' }}>{editing === 'new' ? 'Добавить' : 'Редактировать'}</h2>
        <div style={{ background: 'var(--paper-card)', border: '1px solid var(--line)', borderRadius: 8, padding: 24 }}>
          {fields.map(f => (
            <div key={f.key} style={{ marginBottom: 16 }}>
              <label style={labelStyle}>{f.label}</label>
              {f.type === 'checkbox' ? (
                <input type="checkbox" checked={!!form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.checked })} />
              ) : f.type === 'select' ? (
                <select value={form[f.key] || ''} onChange={e => setForm({ ...form, [f.key]: Number(e.target.value) })} style={inputStyle}>
                  <option value="">— выберите —</option>
                  {(selects[f.key] || []).map(o => <option key={o.id} value={o.id}>{o[f.display]}</option>)}
                </select>
              ) : f.type === 'textarea' ? (
                <textarea value={form[f.key] || ''} onChange={e => setForm({ ...form, [f.key]: e.target.value })} style={{ ...inputStyle, minHeight: 120 }} />
              ) : (
                <input type={f.type} value={form[f.key] ?? ''} onChange={e => setForm({ ...form, [f.key]: f.type === 'number' ? Number(e.target.value) : e.target.value })} style={{ ...inputStyle, width: f.w || '100%' }} />
              )}
            </div>
          ))}
          <button onClick={save} style={btnPrimary}><Save size={16} style={{ marginRight: 8 }} /> Сохранить</button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={{ fontFamily: 'Oswald', fontSize: 22, color: 'var(--ink)' }}>{title}</h2>
        <button onClick={startNew} style={{ ...btnPrimary, width: 'auto', display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px' }}><Plus size={16} /> Добавить</button>
      </div>
      <div style={{ background: 'var(--paper-card)', border: '1px solid var(--line)', borderRadius: 8, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
          <thead>
            <tr style={{ borderBottom: '2px solid var(--accent)', textAlign: 'left' }}>
              {fields.filter(f => f.type !== 'select').map(f => <th key={f.key} style={thStyle}>{f.label}</th>)}
              <th style={thStyle}>Действия</th>
            </tr>
          </thead>
          <tbody>
            {items.map(item => (
              <tr key={item.id} style={{ borderBottom: '1px solid var(--line)' }}>
                {fields.filter(f => f.type !== 'select').map(f => (
                  <td key={f.key} style={tdStyle}>{f.type === 'checkbox' ? (item[f.key] ? '✓' : '—') : item[f.key]}</td>
                ))}
                <td style={tdStyle}>
                  <button onClick={() => startEdit(item)} style={iconBtn}><Pencil size={15} /></button>
                  <button onClick={() => del(item.id)} style={{ ...iconBtn, color: '#8a2c2b' }}><Trash2 size={15} /></button>
                </td>
              </tr>
            ))}
            {!items.length && <tr><td colSpan={99} style={{ ...tdStyle, textAlign: 'center', color: 'var(--ink-faint)', fontStyle: 'italic' }}>Пока пусто</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}
const labelStyle = { display: 'block', fontFamily: 'Oswald', fontSize: 13, color: 'var(--accent-deep)', marginBottom: 4, letterSpacing: 0.3 }
const thStyle = { padding: '12px 14px', fontFamily: 'Oswald', fontSize: 13, color: 'var(--accent-deep)', letterSpacing: 0.5 }
const tdStyle = { padding: '10px 14px', color: 'var(--ink-soft)' }
const iconBtn = { background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', padding: 4 }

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
        <button onClick={() => setEditing(null)} style={{ ...sideBtn, marginBottom: 16 }}><ArrowLeft size={16} /> Назад</button>
        <h2 style={{ fontFamily: 'Oswald', fontSize: 22, marginBottom: 20 }}>{editing === 'new' ? 'Добавить экспонат' : 'Редактировать'}</h2>
        <div style={{ background: 'var(--paper-card)', border: '1px solid var(--line)', borderRadius: 8, padding: 24 }}>
          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Витрина</label>
            <select value={form.showcase || ''} onChange={e => setForm({ ...form, showcase: Number(e.target.value) })} style={inputStyle}>
              <option value="">— выберите —</option>
              {showcases.map(s => <option key={s.id} value={s.id}>{s.name_ru}</option>)}
            </select>
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Порядок</label>
            <input type="number" value={form.order ?? 0} onChange={e => setForm({ ...form, order: Number(e.target.value) })} style={{ ...inputStyle, width: 80 }} />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Фотография</label>
            {form.image && !imageFile && <img src={form.image} alt="" style={{ maxHeight: 120, borderRadius: 4, marginBottom: 8, display: 'block', border: '1px solid var(--line)' }} />}
            <input type="file" accept="image/*" onChange={e => setImageFile(e.target.files[0])} />
          </div>
          {[['title_kz', 'Заголовок (қаз)'], ['title_ru', 'Заголовок (рус)'], ['title_en', 'Заголовок (eng)']].map(([k, l]) => (
            <div key={k} style={{ marginBottom: 16 }}>
              <label style={labelStyle}>{l}</label>
              <input type="text" value={form[k] || ''} onChange={e => setForm({ ...form, [k]: e.target.value })} style={inputStyle} />
            </div>
          ))}
          {[['text_kz', 'Текст (қаз)'], ['text_ru', 'Текст (рус)'], ['text_en', 'Текст (eng)']].map(([k, l]) => (
            <div key={k} style={{ marginBottom: 16 }}>
              <label style={labelStyle}>{l}</label>
              <textarea value={form[k] || ''} onChange={e => setForm({ ...form, [k]: e.target.value })} style={{ ...inputStyle, minHeight: 120 }} />
            </div>
          ))}
          <button onClick={save} style={btnPrimary}><Save size={16} style={{ marginRight: 8 }} /> Сохранить</button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={{ fontFamily: 'Oswald', fontSize: 22, color: 'var(--ink)' }}>Экспонаты</h2>
        <button onClick={startNew} style={{ ...btnPrimary, width: 'auto', display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px' }}><Plus size={16} /> Добавить</button>
      </div>
      <div style={{ background: 'var(--paper-card)', border: '1px solid var(--line)', borderRadius: 8, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
          <thead><tr style={{ borderBottom: '2px solid var(--accent)', textAlign: 'left' }}>
            <th style={thStyle}>Фото</th><th style={thStyle}>Заголовок</th><th style={thStyle}>Витрина</th><th style={thStyle}>Действия</th>
          </tr></thead>
          <tbody>
            {items.map(item => (
              <tr key={item.id} style={{ borderBottom: '1px solid var(--line)' }}>
                <td style={tdStyle}>{item.image ? <img src={item.image} alt="" style={{ height: 40, borderRadius: 3 }} /> : <Building2 size={20} color="var(--ink-faint)" />}</td>
                <td style={tdStyle}>{item.title_ru || item.title_kz || '—'}</td>
                <td style={tdStyle}>{item.showcase_name || `#${item.showcase}`}</td>
                <td style={tdStyle}>
                  <button onClick={() => startEdit(item)} style={iconBtn}><Pencil size={15} /></button>
                  <button onClick={() => del(item.id)} style={{ ...iconBtn, color: '#8a2c2b' }}><Trash2 size={15} /></button>
                </td>
              </tr>
            ))}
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
      <button onClick={() => setEditing(null)} style={{ ...sideBtn, marginBottom: 16 }}><ArrowLeft size={16} /> Назад</button>
      <h2 style={{ fontFamily: 'Oswald', fontSize: 22, marginBottom: 20 }}>Редактировать: {form.slug}</h2>
      <div style={{ background: 'var(--paper-card)', border: '1px solid var(--line)', borderRadius: 8, padding: 24 }}>
        {[['title_kz','Заголовок (қаз)'],['title_ru','Заголовок (рус)'],['title_en','Заголовок (eng)']].map(([k,l]) => (
          <div key={k} style={{ marginBottom: 16 }}><label style={labelStyle}>{l}</label><input value={form[k]||''} onChange={e => setForm({...form,[k]:e.target.value})} style={inputStyle}/></div>
        ))}
        {[['content_kz','Содержание (қаз)'],['content_ru','Содержание (рус)'],['content_en','Содержание (eng)']].map(([k,l]) => (
          <div key={k} style={{ marginBottom: 16 }}><label style={labelStyle}>{l}</label><textarea value={form[k]||''} onChange={e => setForm({...form,[k]:e.target.value})} style={{...inputStyle,minHeight:140}}/></div>
        ))}
        <button onClick={save} style={btnPrimary}><Save size={16} style={{marginRight:8}}/> Сохранить</button>
      </div>
    </div>
  )

  return (
    <div>
      <h2 style={{ fontFamily: 'Oswald', fontSize: 22, marginBottom: 20, color: 'var(--ink)' }}>Инфо-страницы</h2>
      {pages.map(p => (
        <div key={p.id} className="tile" style={{ marginBottom: 12, cursor: 'pointer' }} onClick={() => startEdit(p)}>
          <div className="tile-name">{p.title_ru || p.slug}</div>
          <div className="tile-meta">{p.slug}</div>
        </div>
      ))}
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
      <h2 style={{ fontFamily: 'Oswald', fontSize: 22, marginBottom: 20, color: 'var(--ink)' }}>Настройки сайта</h2>
      <div style={{ background: 'var(--paper-card)', border: '1px solid var(--line)', borderRadius: 8, padding: 24 }}>
        {[['site_title_kz','Название сайта (қаз)'],['site_title_ru','Название сайта (рус)'],['site_title_en','Название сайта (eng)']].map(([k,l]) => (
          <div key={k} style={{ marginBottom: 16 }}><label style={labelStyle}>{l}</label><input value={form[k]||''} onChange={e => setForm({...form,[k]:e.target.value})} style={inputStyle}/></div>
        ))}
        <div style={{ display: 'flex', gap: 20, marginBottom: 16 }}>
          <div><label style={labelStyle}>Основной цвет (фон)</label><input type="color" value={form.primary_color||'#ece3d0'} onChange={e => setForm({...form,primary_color:e.target.value})} /></div>
          <div><label style={labelStyle}>Акцентный цвет</label><input type="color" value={form.accent_color||'#6b6233'} onChange={e => setForm({...form,accent_color:e.target.value})} /></div>
        </div>
        <div style={{ display: 'flex', gap: 24, marginBottom: 20 }}>
          <div>
            <label style={labelStyle}>Квадратный логотип</label>
            {form.logo_square && <img src={form.logo_square} alt="" style={{ height: 60, display: 'block', marginBottom: 8 }} />}
            <input type="file" accept="image/*" onChange={e => setLogoSq(e.target.files[0])} />
          </div>
          <div>
            <label style={labelStyle}>Круглый логотип</label>
            {form.logo_round && <img src={form.logo_round} alt="" style={{ height: 60, display: 'block', marginBottom: 8 }} />}
            <input type="file" accept="image/*" onChange={e => setLogoRd(e.target.files[0])} />
          </div>
        </div>
        <button onClick={save} style={btnPrimary}><Save size={16} style={{marginRight:8}}/> Сохранить</button>
        {saved && <div style={{ color: 'var(--accent)', marginTop: 12, fontFamily: 'Oswald', fontSize: 13 }}>✓ Сохранено!</div>}
      </div>
    </div>
  )
}

/* ═══ Main Export ═══ */
export default function AdminPanel() {
  const { user } = useAuth()
  if (!user) return <LoginPage />
  return <AdminLayout />
}
