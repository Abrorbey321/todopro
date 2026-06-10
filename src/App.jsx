import { useEffect, useMemo, useState } from 'react'

const STORAGE_KEY = 'my-todo-tasks-v1'

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function formatMoney(n) {
  return new Intl.NumberFormat('uz-UZ').format(n || 0) + ' so\'m'
}

function monthKey(dateStr) {
  const d = new Date(dateStr)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

function monthLabel(key) {
  const [y, m] = key.split('-')
  const names = ['Yanvar','Fevral','Mart','Aprel','May','Iyun','Iyul','Avgust','Sentabr','Oktabr','Noyabr','Dekabr']
  return `${names[parseInt(m,10)-1]} ${y}`
}

export default function App() {
  const [tasks, setTasks] = useState(loadTasks)
  const [title, setTitle] = useState('')
  const [price, setPrice] = useState('')
  const [date, setDate] = useState(() => new Date().toISOString().slice(0,10))
  const [filter, setFilter] = useState('all')
  const [selectedMonth, setSelectedMonth] = useState(() => monthKey(new Date().toISOString()))

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  }, [tasks])

  function addTask(e) {
    e.preventDefault()
    if (!title.trim()) return
    const newTask = {
      id: Date.now(),
      title: title.trim(),
      price: Number(price) || 0,
      date,
      done: false,
    }
    setTasks([newTask, ...tasks])
    setTitle('')
    setPrice('')
  }

  function toggle(id) {
    setTasks(tasks.map(t => t.id === id ? { ...t, done: !t.done } : t))
  }

  function remove(id) {
    setTasks(tasks.filter(t => t.id !== id))
  }

  const monthTasks = useMemo(
    () => tasks.filter(t => monthKey(t.date) === selectedMonth),
    [tasks, selectedMonth]
  )

  const visibleTasks = useMemo(() => {
    if (filter === 'done') return monthTasks.filter(t => t.done)
    if (filter === 'undone') return monthTasks.filter(t => !t.done)
    return monthTasks
  }, [monthTasks, filter])

  const stats = useMemo(() => {
    const done = monthTasks.filter(t => t.done)
    const undone = monthTasks.filter(t => !t.done)
    const earned = done.reduce((s, t) => s + (t.price || 0), 0)
    const pending = undone.reduce((s, t) => s + (t.price || 0), 0)
    return {
      total: monthTasks.length,
      doneCount: done.length,
      undoneCount: undone.length,
      earned,
      pending,
    }
  }, [monthTasks])

  const monthsReport = useMemo(() => {
    const map = {}
    for (const t of tasks) {
      const k = monthKey(t.date)
      if (!map[k]) map[k] = { key: k, count: 0, earned: 0, pending: 0 }
      map[k].count += 1
      if (t.done) map[k].earned += (t.price || 0)
      else map[k].pending += (t.price || 0)
    }
    return Object.values(map).sort((a,b) => b.key.localeCompare(a.key))
  }, [tasks])

  const availableMonths = useMemo(() => {
    const set = new Set(tasks.map(t => monthKey(t.date)))
    set.add(selectedMonth)
    return Array.from(set).sort((a,b) => b.localeCompare(a))
  }, [tasks, selectedMonth])

  return (
    <div className="container">
      <h1>Ishlarim ro'yxati</h1>
      <p className="subtitle">Topshiriqlaringizni kiriting, bajarganingizni belgilang va oylik daromadingizni kuzating.</p>

      <div className="card">
        <h3 style={{marginTop:0}}>Yangi ish qo'shish</h3>
        <form onSubmit={addTask} className="form-row">
          <input
            placeholder="Ish nomi (masalan: Mijoz uchun dizayn)"
            value={title}
            onChange={e => setTitle(e.target.value)}
          />
          <input
            type="number"
            placeholder="Haqi (so'm)"
            value={price}
            onChange={e => setPrice(e.target.value)}
            min="0"
          />
          <input
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
          />
          <button type="submit">Qo'shish</button>
        </form>
      </div>

      <div className="card">
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:12}}>
          <h3 style={{margin:0}}>Oy bo'yicha ishlar</h3>
          <select
            value={selectedMonth}
            onChange={e => setSelectedMonth(e.target.value)}
            style={{padding:'8px 12px',borderRadius:8,background:'#0f172a',color:'#e2e8f0',border:'1px solid #475569'}}
          >
            {availableMonths.map(m => (
              <option key={m} value={m}>{monthLabel(m)}</option>
            ))}
          </select>
        </div>

        <div className="stats" style={{marginTop:16}}>
          <div className="stat">
            <div className="stat-label">Jami ishlar</div>
            <div className="stat-value">{stats.total}</div>
          </div>
          <div className="stat">
            <div className="stat-label">Bajarilgan</div>
            <div className="stat-value" style={{color:'#22c55e'}}>{stats.doneCount}</div>
          </div>
          <div className="stat">
            <div className="stat-label">Bajarilmagan</div>
            <div className="stat-value" style={{color:'#f59e0b'}}>{stats.undoneCount}</div>
          </div>
          <div className="stat">
            <div className="stat-label">Topgan daromad</div>
            <div className="stat-value" style={{color:'#22c55e'}}>{formatMoney(stats.earned)}</div>
          </div>
          <div className="stat">
            <div className="stat-label">Kutilayotgan</div>
            <div className="stat-value" style={{color:'#94a3b8'}}>{formatMoney(stats.pending)}</div>
          </div>
        </div>

        <div className="tabs" style={{marginTop:20}}>
          <div className={`tab ${filter==='all'?'active':''}`} onClick={() => setFilter('all')}>Hammasi</div>
          <div className={`tab ${filter==='undone'?'active':''}`} onClick={() => setFilter('undone')}>Bajarilmagan</div>
          <div className={`tab ${filter==='done'?'active':''}`} onClick={() => setFilter('done')}>Bajarilgan</div>
        </div>

        {visibleTasks.length === 0 ? (
          <div className="empty">Bu oyda ishlar topilmadi.</div>
        ) : visibleTasks.map(t => (
          <div key={t.id} className={`task ${t.done?'done':''}`}>
            <input type="checkbox" checked={t.done} onChange={() => toggle(t.id)} />
            <div style={{flex:1}}>
              <div className="task-title">{t.title}</div>
              <div className="task-meta">{t.date}</div>
            </div>
            <div className="task-price">{formatMoney(t.price)}</div>
            <button className="danger" onClick={() => remove(t.id)}>O'chirish</button>
          </div>
        ))}
      </div>

      <div className="card">
        <h3 style={{marginTop:0}}>Oylik hisobot</h3>
        {monthsReport.length === 0 ? (
          <div className="empty">Hali ma'lumot yo'q.</div>
        ) : monthsReport.map(m => (
          <div key={m.key} className="month-row">
            <div>
              <div style={{fontWeight:600}}>{monthLabel(m.key)}</div>
              <div className="task-meta">{m.count} ta ish · kutilayotgan {formatMoney(m.pending)}</div>
            </div>
            <div style={{textAlign:'right'}}>
              <div className="task-meta">Daromad</div>
              <div style={{fontWeight:700,color:'#22c55e',fontSize:18}}>{formatMoney(m.earned)}</div>
            </div>
          </div>
        ))}
      </div>

      <p style={{textAlign:'center',color:'#64748b',fontSize:12}}>
        Ma'lumotlar brauzeringizning localStorage'ida saqlanadi.
      </p>
    </div>
  )
}
