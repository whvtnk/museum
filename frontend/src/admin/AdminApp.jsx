import { useState, useEffect, useCallback } from 'react'
import { Routes, Route, Link, useNavigate, useParams, Navigate } from 'react-router-dom'
import { LayoutDashboard, Layers, FileText, Settings, LogOut, Plus, Pencil, Trash2, ArrowLeft, Image, Save } from 'lucide-react'
import { adminApi, isLoggedIn, saveToken, clearToken } from './api'
import './admin.css'

/* ──────── Login ──────── */
function Login() {
  const [u, setU] = useState('')
  const [p, setP] = useState('')
  const [err, setErr] = useState('')
  const nav = useNavigate()

  const submit = async (e) => {
    e.preventDefault(); setErr('')
    const res = await adminApi.login(u, p)
    if (res.token) { saveToken(res.token); nav('/admin-panel/dashboard') }
    else setErr(res.error || 'Ошибка входа')
  }

  if (isLoggedIn()) return <Navigate to="/admin-panel/dashboard" />

  return (
    <div className="al-login-page">
      <div className="al-login-card">
        <img src="/logo-square.png" alt="" style={{ height: 64, marginBottom: 16 }} />
        <h2>Вход в панель управления</h2>
        <form onSubmit={submit}>
          <input placeholder="Логин" value={u} onChange={e => setU(e.target.value)} required />
          <input placeholder="Пароль" type="password" value={p} onChange={e => setP(e.target.value)} required />
          {err && <div className="al-err">{err}</div>}
          <button type="submit" className="al-btn al-btn-primary">Войти</button>
        </form>
      </div>
    </div>
  )
}

/* ──────── Sidebar + Layout ──────── */
function AdminLayout({ children }) {
  const nav = useNavigate()
  const logout = async () => { try { await adminApi.logout() } catch {} clearToken(); nav('/admin-panel') }

  if (!isLoggedIn()) return <Navigate to="/admin-panel" />

  return (
    <div className="al-layout">
      <aside className="al-sidebar">
        <div className="al-sidebar-logo">
          <img src="/logo-square.png" alt="" style={{ height: 40 }} />
          <span>Админ-панель</span>
        </div>
        <nav>
          <Link to="/admin-panel/dashboard" className="al-nav-item"><LayoutDashboard size={18} /> Панель</Link>
          <Link to="/admin-panel/floors" className="al-nav-item"><Layers size={18} /> Этажи</Link>
          <Link to="/admin-panel/info-pages" className="al-nav-item"><FileText size={18} /> Инфо-страницы</Link>
          <Link to="/admin-panel/settings" className="al-nav-item"><Settings size={18} /> Настройки</Link>
        </nav>
        <button onClick={logout} className="al-nav-item al-logout"><LogOut size={18} /> Выйти</button>
      </aside>
      <main className="al-main">{children}</main>
    </div>
  )
}

/* ──────── Dashboard ──────── */
function Dashboard() {
  const [d, setD] = useState(null)
  useEffect(() => { adminApi.dashboard().then(setD) }, [])
  if (!d) return <div className="al-loading">Загрузка...</div>
  const items = [
    { label: 'Этажей', val: d.floors }, { label: 'Экспозиций', val: d.expositions },
    { label: 'Витрин', val: d.showcases }, { label: 'Экспонатов', val: d.exhibits },
  ]
  return (
    <div>
      <h1 className="al-title">Панель управления</h1>
      <div className="al-stat-grid">
        {items.map((it, i) => <div key={i} className="al-stat-card"><div className="al-stat-val">{it.val}</div><div className="al-stat-lbl">{it.label}</div></div>)}
      </div>
      <div style={{ marginTop: 28 }}>
        <Link to="/admin-panel/floors" className="al-btn al-btn-primary">Управление этажами →</Link>
      </div>
    </div>
  )
}

/* ──────── Reusable: Trilingual Fields ──────── */
function TriFields({ data, setData, field, label, textarea }) {
  const Tag = textarea ? 'textarea' : 'input'
  return (
    <div className="al-tri">
      <label>{label}</label>
      <div className="al-tri-row">
        {['kz', 'ru', 'en'].map(lng => (
          <div key={lng} className="al-tri-col">
            <span className="al-tri-lng">{lng.toUpperCase()}</span>
            <Tag value={data[`${field}_${lng}`] || ''} onChange={e => setData({ ...data, [`${field}_${lng}`]: e.target.value })}
              rows={textarea ? 4 : undefined} />
          </div>
        ))}
      </div>
    </div>
  )
}

/* ──────── Generic Item List ──────── */
function ItemList({ items, onEdit, onDelete, renderLabel }) {
  return (
    <div className="al-item-list">
      {items.map(it => (
        <div key={it.id} className="al-item-row">
          <span className="al-item-label">{renderLabel(it)}</span>
          <div className="al-item-actions">
            <button onClick={() => onEdit(it)} title="Редактировать"><Pencil size={16} /></button>
            <button onClick={() => onDelete(it)} title="Удалить" className="al-btn-danger"><Trash2 size={16} /></button>
          </div>
        </div>
      ))}
      {!items.length && <div className="al-empty">Пока пусто</div>}
    </div>
  )
}

/* ──────── Floors ──────── */
function Floors() {
  const [floors, setFloors] = useState([])
  const [form, setForm] = useState(null) // null=hidden, {}=new, {id}=edit
  const load = useCallback(() => adminApi.floors().then(setFloors), [])
  useEffect(() => { load() }, [load])
  const nav = useNavigate()

  const save = async () => {
    if (form.id) await adminApi.updateFloor(form.id, form)
    else await adminApi.createFloor(form)
    setForm(null); load()
  }
  const del = async (f) => { if (confirm(`Удалить "${f.name_ru}"?`)) { await adminApi.deleteFloor(f.id); load() } }
  const blank = { order: floors.length + 1, name_kz: '', name_ru: '', name_en: '', is_published: true }

  return (
    <div>
      <div className="al-header-row">
        <h1 className="al-title">Этажи</h1>
        <button className="al-btn al-btn-primary" onClick={() => setForm(blank)}><Plus size={16} /> Добавить этаж</button>
      </div>
      <ItemList items={floors}
        renderLabel={f => <Link to={`/admin-panel/floor/${f.id}`}>{f.name_ru} {!f.is_published && '(скрыт)'}</Link>}
        onEdit={f => setForm({ ...f })} onDelete={del} />
      {form && (
        <div className="al-modal-bg" onClick={() => setForm(null)}>
          <div className="al-modal" onClick={e => e.stopPropagation()}>
            <h3>{form.id ? 'Редактировать этаж' : 'Новый этаж'}</h3>
            <TriFields data={form} setData={setForm} field="name" label="Название" />
            <label className="al-check"><input type="checkbox" checked={form.is_published} onChange={e => setForm({ ...form, is_published: e.target.checked })} /> Опубликован</label>
            <label>Порядок <input type="number" value={form.order} onChange={e => setForm({ ...form, order: +e.target.value })} /></label>
            <div className="al-modal-actions">
              <button className="al-btn" onClick={() => setForm(null)}>Отмена</button>
              <button className="al-btn al-btn-primary" onClick={save}><Save size={16} /> Сохранить</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/* ──────── Floor Detail → Expositions ──────── */
function FloorDetail() {
  const { id } = useParams()
  const [floor, setFloor] = useState(null)
  const [expos, setExpos] = useState([])
  const [form, setForm] = useState(null)
  const nav = useNavigate()
  const load = useCallback(() => { adminApi.floor(id).then(setFloor); adminApi.expositions(id).then(setExpos) }, [id])
  useEffect(() => { load() }, [load])

  const save = async () => {
    const data = { ...form, floor: +id }
    if (form.id) await adminApi.updateExposition(form.id, data)
    else await adminApi.createExposition(data)
    setForm(null); load()
  }
  const del = async (e) => { if (confirm(`Удалить "${e.name_ru}"?`)) { await adminApi.deleteExposition(e.id); load() } }
  const blank = { order: expos.length + 1, name_kz: '', name_ru: '', name_en: '' }

  return (
    <div>
      <Link to="/admin-panel/floors" className="al-back"><ArrowLeft size={16} /> Все этажи</Link>
      <div className="al-header-row">
        <h1 className="al-title">{floor?.name_ru || '...'} — Экспозиции</h1>
        <button className="al-btn al-btn-primary" onClick={() => setForm(blank)}><Plus size={16} /> Добавить</button>
      </div>
      <ItemList items={expos}
        renderLabel={e => <Link to={`/admin-panel/exposition/${e.id}`}>{e.name_ru}</Link>}
        onEdit={e => setForm({ ...e })} onDelete={del} />
      {form && (
        <div className="al-modal-bg" onClick={() => setForm(null)}>
          <div className="al-modal" onClick={e => e.stopPropagation()}>
            <h3>{form.id ? 'Редактировать' : 'Новая экспозиция'}</h3>
            <TriFields data={form} setData={setForm} field="name" label="Название" />
            <label>Порядок <input type="number" value={form.order} onChange={e => setForm({ ...form, order: +e.target.value })} /></label>
            <div className="al-modal-actions">
              <button className="al-btn" onClick={() => setForm(null)}>Отмена</button>
              <button className="al-btn al-btn-primary" onClick={save}><Save size={16} /> Сохранить</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/* ──────── Exposition Detail → Showcases ──────── */
function ExpositionDetail() {
  const { id } = useParams()
  const [items, setItems] = useState([])
  const [form, setForm] = useState(null)
  const load = useCallback(() => adminApi.showcases(id).then(setItems), [id])
  useEffect(() => { load() }, [load])

  const save = async () => {
    const data = { ...form, exposition: +id }
    if (form.id) await adminApi.updateShowcase(form.id, data)
    else await adminApi.createShowcase(data)
    setForm(null); load()
  }
  const del = async (s) => { if (confirm(`Удалить "${s.name_ru}"?`)) { await adminApi.deleteShowcase(s.id); load() } }
  const blank = { order: items.length + 1, number: '', name_kz: '', name_ru: '', name_en: '' }

  return (
    <div>
      <button className="al-back" onClick={() => history.back()}><ArrowLeft size={16} /> Назад</button>
      <div className="al-header-row">
        <h1 className="al-title">Витрины экспозиции</h1>
        <button className="al-btn al-btn-primary" onClick={() => setForm(blank)}><Plus size={16} /> Добавить</button>
      </div>
      <ItemList items={items}
        renderLabel={s => <Link to={`/admin-panel/showcase/${s.id}`}>{s.number ? `№${s.number}: ` : ''}{s.name_ru}</Link>}
        onEdit={s => setForm({ ...s })} onDelete={del} />
      {form && (
        <div className="al-modal-bg" onClick={() => setForm(null)}>
          <div className="al-modal" onClick={e => e.stopPropagation()}>
            <h3>{form.id ? 'Редактировать' : 'Новая витрина'}</h3>
            <label>Номер витрины <input value={form.number} onChange={e => setForm({ ...form, number: e.target.value })} placeholder="Напр. 4" /></label>
            <TriFields data={form} setData={setForm} field="name" label="Название" />
            <label>Порядок <input type="number" value={form.order} onChange={e => setForm({ ...form, order: +e.target.value })} /></label>
            <div className="al-modal-actions">
              <button className="al-btn" onClick={() => setForm(null)}>Отмена</button>
              <button className="al-btn al-btn-primary" onClick={save}><Save size={16} /> Сохранить</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/* ──────── Showcase Detail → Exhibits ──────── */
function ShowcaseDetail() {
  const { id } = useParams()
  const [items, setItems] = useState([])
  const [form, setForm] = useState(null)
  const [imgFile, setImgFile] = useState(null)
  const load = useCallback(() => adminApi.exhibits(id).then(setItems), [id])
  useEffect(() => { load() }, [load])

  const save = async () => {
    const fd = new FormData()
    fd.append('showcase', id)
    fd.append('order', form.order || 0)
    ;['title_kz','title_ru','title_en','text_kz','text_ru','text_en'].forEach(k => fd.append(k, form[k] || ''))
    if (imgFile) fd.append('image', imgFile)
    if (form.id) await adminApi.updateExhibit(form.id, fd)
    else await adminApi.createExhibit(fd)
    setForm(null); setImgFile(null); load()
  }
  const del = async (ex) => { if (confirm(`Удалить "${ex.title_ru}"?`)) { await adminApi.deleteExhibit(ex.id); load() } }
  const blank = { order: items.length + 1, title_kz: '', title_ru: '', title_en: '', text_kz: '', text_ru: '', text_en: '' }

  return (
    <div>
      <button className="al-back" onClick={() => history.back()}><ArrowLeft size={16} /> Назад</button>
      <div className="al-header-row">
        <h1 className="al-title">Экспонаты витрины</h1>
        <button className="al-btn al-btn-primary" onClick={() => setForm(blank)}><Plus size={16} /> Добавить</button>
      </div>
      <div className="al-exhibits-grid">
        {items.map(ex => (
          <div key={ex.id} className="al-exhibit-card">
            {ex.image ? <img src={ex.image} alt="" /> : <div className="al-exhibit-noimg"><Image size={32} /></div>}
            <div className="al-exhibit-info">
              <strong>{ex.title_ru || 'Без названия'}</strong>
              <p>{(ex.text_ru || '').slice(0, 80)}...</p>
            </div>
            <div className="al-item-actions">
              <button onClick={() => { setForm({ ...ex }); setImgFile(null) }}><Pencil size={16} /></button>
              <button onClick={() => del(ex)} className="al-btn-danger"><Trash2 size={16} /></button>
            </div>
          </div>
        ))}
        {!items.length && <div className="al-empty">Нет экспонатов. Добавьте первый.</div>}
      </div>
      {form && (
        <div className="al-modal-bg" onClick={() => { setForm(null); setImgFile(null) }}>
          <div className="al-modal al-modal-wide" onClick={e => e.stopPropagation()}>
            <h3>{form.id ? 'Редактировать экспонат' : 'Новый экспонат'}</h3>
            <TriFields data={form} setData={setForm} field="title" label="Заголовок" />
            <TriFields data={form} setData={setForm} field="text" label="Текст" textarea />
            <div className="al-img-upload">
              <label>Фото</label>
              {(form.image && !imgFile) && <img src={form.image} alt="" className="al-img-preview" />}
              <input type="file" accept="image/*" onChange={e => setImgFile(e.target.files[0])} />
              {imgFile && <span className="al-img-name">{imgFile.name}</span>}
            </div>
            <label>Порядок <input type="number" value={form.order} onChange={e => setForm({ ...form, order: +e.target.value })} /></label>
            <div className="al-modal-actions">
              <button className="al-btn" onClick={() => { setForm(null); setImgFile(null) }}>Отмена</button>
              <button className="al-btn al-btn-primary" onClick={save}><Save size={16} /> Сохранить</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/* ──────── Info Pages ──────── */
function InfoPages() {
  const [pages, setPages] = useState([])
  const [edit, setEdit] = useState(null)
  useEffect(() => { adminApi.infoPages().then(setPages) }, [])

  const save = async () => {
    await adminApi.updateInfoPage(edit.id, edit)
    setEdit(null)
    adminApi.infoPages().then(setPages)
  }

  return (
    <div>
      <h1 className="al-title">Инфо-страницы</h1>
      {pages.map(pg => (
        <div key={pg.id} className="al-item-row">
          <span className="al-item-label">{pg.title_ru} ({pg.slug})</span>
          <button onClick={() => setEdit({ ...pg })}><Pencil size={16} /></button>
        </div>
      ))}
      {edit && (
        <div className="al-modal-bg" onClick={() => setEdit(null)}>
          <div className="al-modal al-modal-wide" onClick={e => e.stopPropagation()}>
            <h3>Редактировать: {edit.slug}</h3>
            <TriFields data={edit} setData={setEdit} field="title" label="Заголовок" />
            <TriFields data={edit} setData={setEdit} field="content" label="Содержание" textarea />
            <div className="al-modal-actions">
              <button className="al-btn" onClick={() => setEdit(null)}>Отмена</button>
              <button className="al-btn al-btn-primary" onClick={save}><Save size={16} /> Сохранить</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/* ──────── Site Settings ──────── */
function SiteSettingsPage() {
  const [s, setS] = useState(null)
  const [logoSq, setLogoSq] = useState(null)
  const [logoRn, setLogoRn] = useState(null)
  const [saved, setSaved] = useState(false)
  useEffect(() => { adminApi.settings().then(setS) }, [])

  const save = async () => {
    const fd = new FormData()
    ;['site_name_kz','site_name_ru','site_name_en','primary_color','accent_color','paper_color'].forEach(k => fd.append(k, s[k] || ''))
    if (logoSq) fd.append('logo_square', logoSq)
    if (logoRn) fd.append('logo_round', logoRn)
    await adminApi.updateSettings(fd)
    setSaved(true); setTimeout(() => setSaved(false), 2000)
  }

  if (!s) return <div className="al-loading">Загрузка...</div>

  return (
    <div>
      <h1 className="al-title">Настройки сайта</h1>
      <div className="al-settings-form">
        <TriFields data={s} setData={setS} field="site_name" label="Название сайта" />
        <h3 style={{ marginTop: 24 }}>Логотипы</h3>
        <div className="al-logos-row">
          <div>
            <label>Квадратный логотип</label>
            {s.logo_square && <img src={s.logo_square} alt="" className="al-img-preview" />}
            <input type="file" accept="image/*" onChange={e => setLogoSq(e.target.files[0])} />
          </div>
          <div>
            <label>Круглый логотип</label>
            {s.logo_round && <img src={s.logo_round} alt="" className="al-img-preview" />}
            <input type="file" accept="image/*" onChange={e => setLogoRn(e.target.files[0])} />
          </div>
        </div>
        <h3 style={{ marginTop: 24 }}>Цвета</h3>
        <div className="al-colors-row">
          <label>Основной <input type="color" value={s.primary_color} onChange={e => setS({ ...s, primary_color: e.target.value })} /></label>
          <label>Акцент <input type="color" value={s.accent_color} onChange={e => setS({ ...s, accent_color: e.target.value })} /></label>
          <label>Фон <input type="color" value={s.paper_color} onChange={e => setS({ ...s, paper_color: e.target.value })} /></label>
        </div>
        <button className="al-btn al-btn-primary" onClick={save} style={{ marginTop: 24 }}><Save size={16} /> Сохранить настройки</button>
        {saved && <span className="al-saved">Сохранено!</span>}
      </div>
    </div>
  )
}

/* ──────── Admin App (exported) ──────── */
export default function AdminApp() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/dashboard" element={<AdminLayout><Dashboard /></AdminLayout>} />
      <Route path="/floors" element={<AdminLayout><Floors /></AdminLayout>} />
      <Route path="/floor/:id" element={<AdminLayout><FloorDetail /></AdminLayout>} />
      <Route path="/exposition/:id" element={<AdminLayout><ExpositionDetail /></AdminLayout>} />
      <Route path="/showcase/:id" element={<AdminLayout><ShowcaseDetail /></AdminLayout>} />
      <Route path="/info-pages" element={<AdminLayout><InfoPages /></AdminLayout>} />
      <Route path="/settings" element={<AdminLayout><SiteSettingsPage /></AdminLayout>} />
    </Routes>
  )
}
