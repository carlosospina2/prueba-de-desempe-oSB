import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getTickets, getMyTickets } from '../api/tickets'
import { useAuth } from '../context/AuthContext'
import { StatusBadge, PriorityBadge } from '../components/StatusBadge'
import '../styles/Tickets.css'

const STATUSES = ['Todos', 'ABIERTO', 'ASIGNADO', 'EN_PROGRESO', 'RESUELTO', 'CERRADO', 'CANCELADO']

export default function Tickets() {
  const { isAdmin } = useAuth()
  const [tickets, setTickets] = useState([])
  const [filtered, setFiltered] = useState([])
  const [statusFilter, setStatusFilter] = useState('Todos')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetcher = isAdmin ? getTickets : getMyTickets
    fetcher()
      .then((data) => {
        setTickets(data)
        setFiltered(data)
      })
      .catch((err) => {
        if (err.response?.status === 403) {
          setError('No tienes permisos para ver esta información.')
        } else {
          setError('No se pudieron cargar los tickets.')
        }
      })
      .finally(() => setLoading(false))
  }, [isAdmin])

  useEffect(() => {
    let result = tickets
    if (statusFilter !== 'Todos') {
      result = result.filter((t) => t.status === statusFilter)
    }
    if (search.trim()) {
      const q = search.toLowerCase()
      result = result.filter(
        (t) =>
          t.title?.toLowerCase().includes(q) ||
          t.description?.toLowerCase().includes(q) ||
          String(t.id).includes(q)
      )
    }
    setFiltered(result)
  }, [statusFilter, search, tickets])

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Tickets de soporte</h1>
          <p className="page-subtitle">
            {isAdmin ? 'Todos los tickets del sistema' : 'Mis tickets'}
          </p>
        </div>
        <Link to="/tickets/new" className="btn-primary">+ Nuevo ticket</Link>
      </div>

      <div className="tickets-toolbar">
        <input
          className="search-input"
          type="text"
          placeholder="Buscar por ID, título o descripción..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="filter-tabs">
          {STATUSES.map((s) => (
            <button
              key={s}
              className={`filter-tab${statusFilter === s ? ' active' : ''}`}
              onClick={() => setStatusFilter(s)}
            >
              {s === 'Todos' ? 'Todos' : <StatusBadge status={s} />}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="loading-state">
          <div className="spinner" />
          <p>Cargando tickets...</p>
        </div>
      ) : error ? (
        <div className="alert alert-error">{error}</div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <p>No se encontraron tickets con los filtros aplicados.</p>
          <Link to="/tickets/new" className="btn-primary" style={{ marginTop: '1rem' }}>
            Crear primer ticket
          </Link>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Título</th>
                <th>Descripción</th>
                <th>Categoría</th>
                <th>Prioridad</th>
                <th>Sede</th>
                <th>Estado</th>
                <th>Fecha</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((ticket) => (
                <tr key={ticket.id}>
                  <td>
                    <span className="ticket-id-label">#{ticket.id}</span>
                  </td>
                  <td className="ticket-title">{ticket.title}</td>
                  <td className="ticket-desc text-muted">
                    {ticket.description?.length > 60
                      ? ticket.description.slice(0, 60) + '…'
                      : ticket.description}
                  </td>
                  <td>{ticket.category}</td>
                  <td><PriorityBadge priority={ticket.priority} /></td>
                  <td>{ticket.sede}</td>
                  <td><StatusBadge status={ticket.status} /></td>
                  <td className="text-muted">
                    {ticket.createdAt
                      ? new Date(ticket.createdAt).toLocaleDateString('es-CO')
                      : '—'}
                  </td>
                  <td>
                    <Link to={`/tickets/${ticket.id}`} className="btn-sm">
                      Ver detalle
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
