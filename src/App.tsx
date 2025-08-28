import { useEffect, useMemo, useState } from 'react'
import { remult } from 'remult'
import { Task } from '../shared/Task'
import './App.css'

export default function App() {
  const taskRepo = useMemo(() => remult.repo(Task), [])
  const [tasks, setTasks] = useState<Task[]>([])
  const [newTitle, setNewTitle] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let ignore = false
    ;(async () => {
      try {
        const data = await taskRepo.find()
        if (!ignore) setTasks(data)
      } catch (e: any) {
        if (!ignore) setError(e?.message ?? 'Failed to load tasks')
      } finally {
        if (!ignore) setLoading(false)
      }
    })()
    return () => {
      ignore = true
    }
  }, [taskRepo])

  async function addTask(e: React.FormEvent) {
    e.preventDefault()
    if (!newTitle.trim()) return
    const created = await taskRepo.insert({ title: newTitle.trim() })
    setTasks((prev) => [created, ...prev])
    setNewTitle('')
  }

  async function toggleCompleted(t: Task) {
    const updated = await taskRepo.update(t.id, { completed: !t.completed })
    setTasks((prev) => prev.map((x) => (x.id === t.id ? updated : x)))
  }

  async function removeTask(t: Task) {
    await taskRepo.delete(t.id)
    setTasks((prev) => prev.filter((x) => x.id !== t.id))
  }

  if (loading) return <div className="card">Loading…</div>
  if (error) return <div className="card">Error: {error}</div>

  return (
    <div className="card" style={{ maxWidth: 520, margin: '2rem auto' }}>
      <h1>Remult Tasks</h1>
      <form onSubmit={addTask} style={{ display: 'flex', gap: 8 }}>
        <input
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="What needs to be done?"
          style={{ flex: 1 }}
        />
        <button type="submit">Add</button>
      </form>
      <ul style={{ listStyle: 'none', padding: 0, marginTop: 16 }}>
        {tasks.map((t) => (
          <li key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input type="checkbox" checked={t.completed} onChange={() => toggleCompleted(t)} />
            <span style={{ flex: 1, textDecoration: t.completed ? 'line-through' : 'none' }}>{t.title}</span>
            <button onClick={() => removeTask(t)} aria-label={`Delete ${t.title}`}>
              ✕
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
