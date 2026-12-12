import { useEffect, useMemo, useState } from 'react'
import { ArrowDown, ArrowRight, CalendarDays, Check, Clock3, Instagram, MapPin, Menu, Phone, Search, Ticket, X, ChevronRight, Theater, ShieldCheck, Plus, Trash2, LogOut } from 'lucide-react'
import { initialPlays, news, type Play } from './data'
import { isSupabaseConfigured, supabase } from './lib/supabase'

type Booking = { id:string; name:string; phone:string; email:string; play:string; date:string; seats:number; created_at:string }
const money = (n:number) => new Intl.NumberFormat('ru-RU').format(n) + ' ₽'

export default function App() {
  const [plays, setPlays] = useState<Play[]>(initialPlays)
  const [active, setActive] = useState<Play | null>(null)
  const [booking, setBooking] = useState<Play | null>(null)
  const [sent, setSent] = useState(false)
  const [filter, setFilter] = useState('Все')
  const [search, setSearch] = useState('')
  const [admin, setAdmin] = useState(false)
  const [showLogin, setShowLogin] = useState(false)
  const [adminEmail, setAdminEmail] = useState('')
  const [adminPassword, setAdminPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [bookings, setBookings] = useState<Booking[]>([])
  const [mobileMenu, setMobileMenu] = useState(false)
  const [toast, setToast] = useState('')
  const [newTitle, setNewTitle] = useState('')
  const [newGenre, setNewGenre] = useState('Драма')

  useEffect(() => {
    const saved = localStorage.getItem('theatre_plays')
    if (saved) { try { setPlays(JSON.parse(saved)) } catch {} }
    const savedBookings = localStorage.getItem('theatre_bookings')
    if (savedBookings) { try { setBookings(JSON.parse(savedBookings)) } catch {} }
    if (supabase) {
      supabase.from('performances').select('*').order('created_at', { ascending: false }).then(({data}) => {
        if (data?.length) setPlays(data as Play[])
      })
      supabase.from('bookings').select('*').order('created_at', { ascending: false }).then(({data}) => {
        if (data) setBookings(data as Booking[])
      })
    }
  }, [])

  const visiblePlays = useMemo(() => plays.filter(p => (filter === 'Все' || p.genre === filter) && p.title.toLowerCase().includes(search.toLowerCase())), [plays, filter, search])
  const notify = (message:string) => { setToast(message); window.setTimeout(() => setToast(''), 2800) }

  async function submitBooking(e:React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!booking) return
    const fd = new FormData(e.currentTarget)
    const item:Booking = { id:crypto.randomUUID(), name:String(fd.get('name')), phone:String(fd.get('phone')), email:String(fd.get('email')), play:booking.title, date:booking.date, seats:Number(fd.get('seats')), created_at:new Date().toISOString() }
    const next = [item, ...bookings]; setBookings(next); localStorage.setItem('theatre_bookings', JSON.stringify(next))
    if (supabase) {
      const { error } = await supabase.from('bookings').insert({ name:item.name, phone:item.phone, email:item.email, performance_id:booking.id, seats:item.seats })
      if (error) notify('Заявка сохранена локально. Ошибка Supabase: ' + error.message)
      else notify('Заявка отправлена в театр')
    } else notify('Заявка сохранена в демо-режиме')
    setBooking(null); setSent(true)
  }

  async function login(e:React.FormEvent) {
    e.preventDefault(); setLoginError('')
    if (supabase) {
      const { error } = await supabase.auth.signInWithPassword({ email:adminEmail, password:adminPassword })
      if (error) { setLoginError(error.message); return }
      setAdmin(true); setShowLogin(false); return
    }
    if (adminEmail === 'admin@theatre.demo' && adminPassword === 'theatre2026') { setAdmin(true); setShowLogin(false); return }
    setLoginError('Для демо используйте admin@theatre.demo / theatre2026')
  }

  async function addPlay(e:React.FormEvent) {
    e.preventDefault()
    if (!newTitle.trim()) return
    const item:Play = { id:crypto.randomUUID(), title:newTitle, genre:newGenre, age:'12+', duration:'2 ч', date:'Дата уточняется', time:'19:00', price:1200, image:'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=1200&q=85', description:'Описание спектакля добавляется редактором.' }
    const next = [item, ...plays]; setPlays(next); localStorage.setItem('theatre_plays', JSON.stringify(next))
    if (supabase) {
      const { error } = await supabase.from('performances').insert({ title:item.title, genre:item.genre, age:item.age, duration:item.duration, date:item.date, time:item.time, price:item.price, image:item.image, description:item.description })
      if (error) notify('Добавлено в демо-список, Supabase: ' + error.message)
      else notify('Спектакль опубликован')
    } else notify('Спектакль добавлен в демо-режиме')
    setNewTitle('')
  }

  async function removePlay(id:string) {
    const next = plays.filter(p => p.id !== id); setPlays(next); localStorage.setItem('theatre_plays', JSON.stringify(next))
    if (supabase) await supabase.from('performances').delete().eq('id', id)
    notify('Спектакль удалён')
  }

  async function logout() { if (supabase) await supabase.auth.signOut(); setAdmin(false) }

  return <div className="app">
    <header className="header">
      <a className="brand" href="#" onClick={() => setAdmin(false)}><span className="brand-mark"><Theater size={20}/></span><span>ТЕАТР<span className="brand-sub">ИСКУССТВО БЫТЬ ВМЕСТЕ</span></span></a>
      <nav className={mobileMenu ? 'nav open' : 'nav'}>
        <a href="#repertoire" onClick={()=>setMobileMenu(false)}>Афиша</a><a href="#about" onClick={()=>setMobileMenu(false)}>О театре</a><a href="#news" onClick={()=>setMobileMenu(false)}>Новости</a><a href="#contacts" onClick={()=>setMobileMenu(false)}>Контакты</a>
      </nav>
      <div className="header-right"><a className="phone" href="tel:+78121234567">+7 (812) 123-45-67</a><button className="outline-btn" onClick={()=>document.getElementById('repertoire')?.scrollIntoView({behavior:'smooth'})}>Купить билет <ArrowRight size={15}/></button><button className="menu-btn" onClick={()=>setMobileMenu(!mobileMenu)} aria-label="Меню">{mobileMenu?<X/>:<Menu/>}</button></div>
    </header>

    {admin ? <main className="admin-page"><div className="admin-top"><div><div className="eyebrow">ПАНЕЛЬ УПРАВЛЕНИЯ</div><h1>Управление сайтом</h1><p className="muted">{isSupabaseConfigured ? 'Подключено к Supabase' : 'Демо-режим · данные сохраняются в браузере'}</p></div><button className="outline-btn" onClick={logout}><LogOut size={15}/> Выйти</button></div>
      <div className="stats"><div className="stat"><span>Спектакли</span><strong>{plays.length}</strong></div><div className="stat"><span>Заявки</span><strong>{bookings.length}</strong></div><div className="stat"><span>Режим</span><strong className="stat-mode">{isSupabaseConfigured?'Supabase':'Demo'}</strong></div></div>
      <section className="admin-card"><h2>Добавить спектакль</h2><form className="add-form" onSubmit={addPlay}><input value={newTitle} onChange={e=>setNewTitle(e.target.value)} placeholder="Название спектакля" required/><select value={newGenre} onChange={e=>setNewGenre(e.target.value)}><option>Драма</option><option>Комедия</option><option>Мистика</option><option>Сказка</option></select><button className="gold-btn"><Plus size={16}/> Добавить</button></form></section>
      <section className="admin-card"><h2>Спектакли в каталоге</h2><div className="admin-list">{plays.map(p=><div className="admin-row" key={p.id}><div><b>{p.title}</b><small>{p.genre} · {p.date}</small></div><button className="icon-btn danger" onClick={()=>removePlay(p.id)} aria-label="Удалить"><Trash2 size={17}/></button></div>)}</div></section>
      <section className="admin-card"><h2>Заявки на бронирование</h2>{bookings.length===0?<p className="muted">Пока заявок нет.</p>:<div className="admin-list">{bookings.map(b=><div className="admin-row" key={b.id}><div><b>{b.name} · {b.play}</b><small>{b.phone} · {b.email} · Мест: {b.seats}</small></div><small>{new Date(b.created_at).toLocaleDateString('ru-RU')}</small></div>)}</div>}</section>
      <p className="admin-note"><ShieldCheck size={16}/> Демо-учётная запись не предназначена для публикации. Настройте Supabase Auth перед развёртыванием.</p>
    </main> : <>
      <section className="hero">
        <div className="hero-image"></div><div className="hero-shade"></div>
        <div className="hero-content"><div className="eyebrow light"><span></span> СЕЗОН 2026 / 2027</div><h1>Там, где<br/><em>оживает</em> история</h1><p>Театр — это место, где на несколько часов<br/>можно стать частью чего-то большего.</p><div className="hero-actions"><a className="gold-btn" href="#repertoire">Смотреть афишу <ArrowRight size={17}/></a><a className="text-link" href="#about">О театре <ArrowDown size={15}/></a></div></div>
        <div className="hero-side">САНКТ-ПЕТЕРБУРГ <span>·</span> С 1920 ГОДА</div><div className="hero-index">01 <span>/</span> 04</div>
      </section>

      <section className="intro" id="about"><div className="eyebrow">НАША СЦЕНА</div><div className="intro-grid"><h2>Искусство,<br/>которое <em>остаётся</em><br/>с вами.</h2><div className="intro-copy"><p>Мы создаём театр, в котором классика встречается с современностью, а каждая постановка становится разговором со зрителем.</p><p>Приходите за эмоциями, оставайтесь ради историй. Здесь всегда есть место вашему воображению.</p><a className="under-link" href="#contacts">Познакомиться с театром <ArrowRight size={16}/></a></div></div><div className="intro-numbers"><div><b>100+</b><span>лет на сцене</span></div><div><b>40</b><span>постановок в репертуаре</span></div><div><b>250</b><span>вечеров каждый год</span></div></div></section>

      <section className="repertoire section-pad" id="repertoire"><div className="section-head"><div><div className="eyebrow">ВЫБИРАЙТЕ СВОЙ ВЕЧЕР</div><h2>Ближайшие <em>спектакли</em></h2></div><a href="#contacts" className="under-link">Вся афиша <ArrowRight size={16}/></a></div>
        <div className="filterbar"><div className="filters">{['Все','Драма','Мистика','Сказка','Комедия'].map(f=><button key={f} className={filter===f?'filter active':'filter'} onClick={()=>setFilter(f)}>{f}</button>)}</div><label className="searchbox"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Найти спектакль"/></label></div>
        <div className="play-grid">{visiblePlays.map((p,i)=><article className="play-card" key={p.id}><button className="play-image" onClick={()=>setActive(p)}><img src={p.image} alt={p.title}/><span className="image-arrow"><ArrowUpRightIcon/></span><span className="play-number">0{i+1}</span></button><div className="play-meta"><span>{p.genre}</span><span>{p.age}</span><span>{p.duration}</span></div><button className="play-title" onClick={()=>setActive(p)}>{p.title}</button><div className="play-bottom"><div><b>{p.date}</b><span>{p.time}</span></div><button className="ticket-btn" onClick={()=>setBooking(p)}>Билеты от {money(p.price)} <ArrowRight size={15}/></button></div></article>)}</div>
        {visiblePlays.length===0&&<p className="empty">Ничего не найдено. Попробуйте изменить запрос.</p>}
      </section>

      <section className="quote-band"><div className="quote-mark">“</div><blockquote>Театр — это не зеркало,<br/>а увеличительное стекло.</blockquote><span>ВЛАДИМИР МАЯКОВСКИЙ</span></section>

      <section className="news-section section-pad" id="news"><div className="section-head"><div><div className="eyebrow">ИЗ ЖИЗНИ ТЕАТРА</div><h2>Новости и <em>события</em></h2></div><a href="#contacts" className="under-link">Все новости <ArrowRight size={16}/></a></div><div className="news-grid">{news.map((n,i)=><article className="news-card" key={n.title}><span className="news-date">{n.date}</span><h3>{n.title}</h3><p>{n.text}</p><a href="#contacts" className="round-arrow"><ArrowRight size={18}/></a></article>)}</div></section>

      <section className="visit"><div className="visit-photo"></div><div className="visit-copy"><div className="eyebrow light">ЖДЁМ ВАС В ГОСТИ</div><h2>Ваш вечер<br/>начинается <em>здесь</em></h2><p>Откройте двери в мир, где каждая история имеет значение.</p><a href="#repertoire" className="gold-btn">Выбрать спектакль <ArrowRight size={16}/></a></div></section>
      <footer id="contacts"><div className="footer-main"><div className="footer-brand"><div className="brand"><span className="brand-mark"><Theater size={20}/></span><span>ТЕАТР<span className="brand-sub">ИСКУССТВО БЫТЬ ВМЕСТЕ</span></span></div><p>Истории, которые<br/>объединяют поколения.</p></div><div><div className="footer-label">АДРЕС</div><p>Санкт-Петербург,<br/>наб. реки Фонтанки, 50</p><a href="https://yandex.ru/maps/" target="_blank">Построить маршрут <ArrowRight size={14}/></a></div><div><div className="footer-label">КАССА</div><p>Ежедневно<br/>с 11:00 до 20:00</p><a href="tel:+78121234567">+7 (812) 123-45-67</a></div><div><div className="footer-label">СЛЕДИТЕ ЗА НАМИ</div><p>Самое интересное<br/>из жизни театра.</p><a href="#news"><Instagram size={15}/> Instagram</a></div></div><div className="footer-bottom"><span>© 2026 ТЕАТР. УЧЕБНЫЙ ПРОЕКТ.</span><button onClick={()=>{setAdminEmail('');setAdminPassword('');setLoginError('');setShowLogin(true)}}>Вход для сотрудников <ChevronRight size={14}/></button><span>СОЗДАНО С ЛЮБОВЬЮ К ИСКУССТВУ</span></div></footer>
    </>}

    {active&&<div className="modal-backdrop" onClick={()=>setActive(null)}><div className="modal play-modal" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setActive(null)}><X/></button><img src={active.image} alt={active.title}/><div className="modal-body"><div className="eyebrow">{active.genre} · {active.age} · {active.duration}</div><h2>{active.title}</h2><p>{active.description}</p><div className="modal-date"><CalendarDays size={17}/>{active.date} · {active.time}</div><button className="gold-btn" onClick={()=>{setBooking(active);setActive(null)}}>Забронировать от {money(active.price)} <ArrowRight size={16}/></button></div></div></div>}
    {booking&&<div className="modal-backdrop" onClick={()=>setBooking(null)}><div className="modal booking-modal" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setBooking(null)}><X/></button><div className="eyebrow">БРОНИРОВАНИЕ</div><h2>{booking.title}</h2><p className="muted">{booking.date} · {booking.time} · от {money(booking.price)}</p><form onSubmit={submitBooking} className="booking-form"><label>Ваше имя<input name="name" required placeholder="Как к вам обращаться"/></label><label>Телефон<input name="phone" required placeholder="+7 (___) ___-__-__"/></label><label>Email<input name="email" type="email" required placeholder="mail@example.com"/></label><label>Количество мест<select name="seats" defaultValue="2"><option value="1">1 место</option><option value="2">2 места</option><option value="3">3 места</option><option value="4">4 места</option></select></label><button className="gold-btn full">Отправить заявку <ArrowRight size={16}/></button><small>Это учебная форма бронирования. Оплата не производится.</small></form></div></div>}
    {sent&&<div className="modal-backdrop" onClick={()=>setSent(false)}><div className="success-modal" onClick={e=>e.stopPropagation()}><div className="success-icon"><Check/></div><h2>Спасибо за заявку!</h2><p>Мы сохранили вашу заявку. В учебной версии это не является покупкой билета.</p><button className="gold-btn" onClick={()=>setSent(false)}>Понятно</button></div></div>}
    {showLogin&&<div className="modal-backdrop login-overlay"><form className="modal login-modal" onSubmit={login}><button type="button" className="modal-close" onClick={()=>setShowLogin(false)}><X/></button><div className="eyebrow">ДОСТУП СОТРУДНИКОВ</div><h2>Вход в систему</h2><label>Email<input type="email" value={adminEmail} onChange={e=>setAdminEmail(e.target.value)} required placeholder="admin@theatre.demo"/></label><label>Пароль<input type="password" value={adminPassword} onChange={e=>setAdminPassword(e.target.value)} required placeholder="••••••••"/></label>{loginError&&<p className="error">{loginError}</p>}<button className="gold-btn full">Войти <ArrowRight size={16}/></button><p className="login-hint">Демо-доступ: admin@theatre.demo<br/>Пароль: theatre2026</p></form></div>}
    {toast&&<div className="toast">{toast}</div>}
  </div>
}

function ArrowUpRightIcon(){return <ArrowRight size={18}/>}
