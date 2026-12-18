
import { useState, useEffect } from 'react'
import './index.css'

const API_URL = `${import.meta.env.VITE_API_URL}/api/assignments`;

function App() {
  const [assignments, setAssignments] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [title, setTitle] = useState('')
  const [subject, setSubject] = useState('')
  const [due, setDue] = useState('')
  const [priority, setPriority] = useState('Medium')

  // Fetch assignments from MongoDB
  useEffect(() => {
    async function fetchAssignments() {
      try {
        const response = await fetch(API_URL)

        if (!response.ok) {
          throw new Error('Failed to fetch assignments')
        }

        const data = await response.json()
        setAssignments(data)
      } catch (error) {
        setError(error.message)
      } finally {
        setLoading(false)
      }
    }

    fetchAssignments()
  }, [])

  const completed = assignments.filter(
    (item) => item.status === 'Completed'
  ).length

  const pending = assignments.filter(
    (item) => item.status === 'Pending' || item.status === 'In Progress'
  ).length

  // Add assignment to MongoDB
  async function addAssignment(event) {
    event.preventDefault()
    setError('')

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title,
          subject,
          dueDate: due,
          priority,
          status: 'Pending',
        }),
      })

      const newAssignment = await response.json()

      if (!response.ok) {
        throw new Error(newAssignment.message || 'Failed to add assignment')
      }

      setAssignments((previous) => [...previous, newAssignment])

      setTitle('')
      setSubject('')
      setDue('')
      setPriority('Medium')
      setShowForm(false)
    } catch (error) {
      setError(error.message)
    }
  }

  // Update assignment status in MongoDB
  async function toggleComplete(id, currentStatus) {
    setError('')

    const newStatus =
      currentStatus === 'Completed' ? 'Pending' : 'Completed'

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      })

      const updatedAssignment = await response.json()

      if (!response.ok) {
        throw new Error(updatedAssignment.message || 'Failed to update assignment')
      }

      setAssignments((previous) =>
        previous.map((item) =>
          item._id === id ? updatedAssignment : item
        )
      )
    } catch (error) {
      setError(error.message)
    }
  }

  // Delete assignment from MongoDB
  async function deleteAssignment(id) {
    setError('')

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Failed to delete assignment')
      }

      setAssignments((previous) =>
        previous.filter((item) => item._id !== id)
      )
    } catch (error) {
      setError(error.message)
    }
  }

  function formatDate(date) {
    if (!date) return 'No date'

    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    })
  }

  return (
    <div className="min-h-screen bg-[#F0F7F1] text-[#24392D]">
      <header className="flex items-center justify-between border-b border-[#D5E8D9] bg-white px-6 py-4">
        <h1 className="text-2xl font-bold text-[#528567]">
          🌿 DeadlineMate
        </h1>
        <span className="text-sm text-[#528567]">
          Your student planner
        </span>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold">
              Your academic overview
            </h2>
            <p className="mt-2 text-[#53675A]">
              Plan calmly. Finish on time.
            </p>
          </div>

          <button
            onClick={() => setShowForm(!showForm)}
            className="rounded-xl bg-[#528567] px-5 py-3 font-semibold text-white hover:bg-[#416B51]"
          >
            {showForm ? '✕ Close form' : '+ Add assignment'}
          </button>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {showForm && (
          <form
            onSubmit={addAssignment}
            className="mb-8 rounded-2xl border border-[#D5E8D9] bg-white p-6 shadow-sm"
          >
            <h3 className="mb-5 text-xl font-bold">
              Add a new assignment 🌱
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Assignment title
                </label>
                <input
                  required
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="e.g. DBMS Unit 2"
                  className="w-full rounded-xl border border-[#D5E8D9] p-3 outline-none focus:border-[#528567]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Subject
                </label>
                <input
                  required
                  value={subject}
                  onChange={(event) => setSubject(event.target.value)}
                  placeholder="e.g. Database Management"
                  className="w-full rounded-xl border border-[#D5E8D9] p-3 outline-none focus:border-[#528567]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Due date
                </label>
                <input
                  required
                  type="date"
                  value={due}
                  onChange={(event) => setDue(event.target.value)}
                  className="w-full rounded-xl border border-[#D5E8D9] p-3 outline-none focus:border-[#528567]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Priority
                </label>
                <select
                  value={priority}
                  onChange={(event) => setPriority(event.target.value)}
                  className="w-full rounded-xl border border-[#D5E8D9] bg-white p-3 outline-none focus:border-[#528567]"
                >
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="mt-5 rounded-xl bg-[#528567] px-5 py-3 font-semibold text-white hover:bg-[#416B51]"
            >
              Save assignment
            </button>
          </form>
        )}

        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            { label: 'Total assignments', value: assignments.length },
            { label: 'Pending', value: pending },
            { label: 'Completed', value: completed },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-[#D5E8D9] bg-white p-6 shadow-sm"
            >
              <p className="text-sm text-[#53675A]">{item.label}</p>
              <p className="mt-3 text-3xl font-bold text-[#528567]">
                {item.value}
              </p>
            </div>
          ))}
        </section>

        <section>
          <h3 className="mb-4 text-xl font-bold">My assignments</h3>

          {loading ? (
            <p className="rounded-2xl bg-white p-8 text-center">
              Loading assignments... 🌱
            </p>
          ) : assignments.length === 0 ? (
            <div className="rounded-2xl border border-[#D5E8D9] bg-white p-8 text-center">
              <p className="text-lg font-semibold">No assignments yet 🌱</p>
              <p className="mt-2 text-sm text-[#53675A]">
                Click Add assignment to get started.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {assignments.map((assignment) => (
                <article
                  key={assignment._id}
                  className="rounded-2xl border border-[#D5E8D9] bg-white p-5 shadow-sm"
                >
                  <div className="mb-4 flex items-start justify-between gap-2">
                    <h4
                      className={`font-bold ${
                        assignment.status === 'Completed'
                          ? 'line-through text-[#789080]'
                          : ''
                      }`}
                    >
                      {assignment.title}
                    </h4>

                    <span className="rounded-full bg-[#D5E8D9] px-3 py-1 text-xs font-medium text-[#315D42]">
                      {assignment.status}
                    </span>
                  </div>

                  <p className="text-sm text-[#53675A]">
                    {assignment.subject}
                  </p>
                  <p className="mt-3 text-sm">
                    📅 Due: {formatDate(assignment.dueDate)}
                  </p>
                  <p className="mt-2 text-sm">
                    Priority: <span className="font-semibold">{assignment.priority}</span>
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <button
                      onClick={() =>
                        toggleComplete(assignment._id, assignment.status)
                      }
                      className="rounded-lg bg-[#D5E8D9] px-3 py-2 text-sm font-medium text-[#315D42] hover:bg-[#C3DDCA]"
                    >
                      {assignment.status === 'Completed'
                        ? 'Undo complete'
                        : '✓ Complete'}
                    </button>

                    <button
                      onClick={() => deleteAssignment(assignment._id)}
                      className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default App
