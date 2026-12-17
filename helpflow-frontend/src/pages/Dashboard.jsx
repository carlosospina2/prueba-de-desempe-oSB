import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { getTickets, getMyTickets } from '../api/tickets'
import { StatusBadge, PriorityBadge } from '../components/StatusBadge'
import { Link } from 'react-router-dom'
import '../styles/Dashboard.css'

function StatCard({ icon, label, value, color }) {
  return (
    <div className={`stat-card stat-${color}`}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-info">
        <p className="stat-value">{value}</p>
        <p className="stat-label">{label}</p>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { user, isAdmin } = useAuth()
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const displayName = user?.email?.split('@')[0] ?? 'Usuario'

  useEffect(() => {
    const fetcher = isAdmin ? getTickets : getMyTickets
    fetcher()
      .then(setTickets)
      .catch((err) => {
        if (err.response?.status === 403) {
          setError('No tienes permisos para ver todos los tickets.')
        } else {
          setError('No se pudieron cargar los datos.')
        }
      })
      .finally(() => setLoading(false))
  }, [isAdmin])

  const counts = {
    total: tickets.length,
    abiertos: tickets.filter((t) => t.status === 'ABIERTO').length,
    enProgreso: tickets.filter((t) => t.status === 'EN_PROGRESO' || t.status === 'ASIGNADO').length,
    resueltos: tickets.filter((t) => t.status === 'RESUELTO' || t.status === 'CERRADO').length,
  }

  const recent = [...tickets]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5)

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Bienvenido, {displayName} 👋</h1>
          <p className="page-subtitle">
            {new Date().toLocaleDateString('es-CO', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </div>
        {(isAdmin || true) && (
          <Link to="/tickets/new" className="btn-primary">
            + Nuevo ticket
          </Link>
        )}
      </div>

      {loading ? (
        <div className="loading-state">
          <div className="spinner" />
          <p>Cargando datos...</p>
        </div>
      ) : error ? (
        <div className="alert alert-error">{error}</div>
      ) : (
        <>
          <div className="stats-grid">
            <StatCard icon="🎫" label="Total tickets" value={counts.total} color="blue" />
            <StatCard icon="📬" label="Abiertos" value={counts.abiertos} color="orange" />
            <StatCard icon="⚙️" label="En progreso" value={counts.enProgreso} color="purple" />
            <StatCard icon="✅" label="Resueltos" value={counts.resueltos} color="green" />
          </div>

          <div className="dashboard-section">
            <div className="section-header">
              <h2>Actividad reciente</h2>
              <Link to="/tickets" className="link-secondary">Ver todos →</Link>
            </div>

            {recent.length === 0 ? (
              <div className="empty-state">
                <p>🎉 No hay tickets por el momento.</p>
              </div>
            ) : (
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Título</th>
                      <th>Categoría</th>
                      <th>Prioridad</th>
                      <th>Estado</th>
                      <th>Fecha</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recent.map((ticket) => (
                      <tr key={ticket.id}>
                        <td>
                          <Link to={`/tickets/${ticket.id}`} className="ticket-id">
                            #{ticket.id}
                          </Link>
                        </td>
                        <td className="ticket-title">{ticket.title}</td>
                        <td>{ticket.category}</td>
                        <td><PriorityBadge priority={ticket.priority} /></td>
                        <td><StatusBadge status={ticket.status} /></td>
                        <td className="text-muted">
                          {ticket.createdAt
                            ? new Date(ticket.createdAt).toLocaleDateString('es-CO')
                            : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
