import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { getTicketById, updateTicketStatus } from '../api/tickets'
import { useAuth } from '../context/AuthContext'
import { StatusBadge, PriorityBadge } from '../components/StatusBadge'
import '../styles/TicketDetail.css'

const VALID_TRANSITIONS = {
  ABIERTO: ['ASIGNADO', 'CANCELADO'],
  ASIGNADO: ['EN_PROGRESO', 'CANCELADO'],
  EN_PROGRESO: ['RESUELTO', 'CANCELADO'],
  RESUELTO: ['CERRADO'],
  CERRADO: [],
  CANCELADO: [],
}

export default function TicketDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAdmin, user } = useAuth()

  const [ticket, setTicket] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updating, setUpdating] = useState(false)
  const [updateError, setUpdateError] = useState('')
  const [updateSuccess, setUpdateSuccess] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('')
  const [observation, setObservation] = useState('')

  const isTechnician = user?.role === 'ROLE_TECNICO' || user?.role === 'TECNICO'
  const canUpdateStatus = isAdmin || isTechnician

  useEffect(() => {
    getTicketById(id)
      .then((data) => {
        setTicket(data)
        const transitions = VALID_TRANSITIONS[data.status] ?? []
        setSelectedStatus(transitions[0] ?? '')
      })
      .catch((err) => {
        if (err.response?.status === 403) {
          setError('No tienes permisos para ver este ticket.')
        } else if (err.response?.status === 404) {
          setError('Ticket no encontrado.')
        } else {
          setError('No se pudo cargar el ticket.')
        }
      })
      .finally(() => setLoading(false))
  }, [id])

  async function handleStatusUpdate(e) {
    e.preventDefault()
    if (!selectedStatus) return
    setUpdating(true)
    setUpdateError('')
    setUpdateSuccess('')
    try {
      const updated = await updateTicketStatus(id, selectedStatus, observation)
      setTicket(updated)
      setUpdateSuccess(`Estado actualizado a "${selectedStatus}" correctamente.`)
      setObservation('')
      const transitions = VALID_TRANSITIONS[updated.status] ?? []
      setSelectedStatus(transitions[0] ?? '')
    } catch (err) {
      if (err.response?.status === 403) {
        setUpdateError('No tienes permisos para actualizar el estado.')
      } else if (err.response?.data?.message) {
        setUpdateError(err.response.data.message)
      } else {
        setUpdateError('No se pudo actualizar el estado.')
      }
    } finally {
      setUpdating(false)
    }
  }

  if (loading) {
    return (
      <div className="page">
        <div className="loading-state">
          <div className="spinner" />
          <p>Cargando ticket...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="page">
        <div className="alert alert-error">{error}</div>
        <button className="btn-secondary" onClick={() => navigate(-1)}>← Volver</button>
      </div>
    )
  }

  const availableTransitions = VALID_TRANSITIONS[ticket.status] ?? []

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <div className="breadcrumb">
            <Link to="/tickets">Tickets</Link> / <span>#{ticket.id}</span>
          </div>
          <h1 className="page-title">{ticket.title}</h1>
        </div>
        <button className="btn-secondary" onClick={() => navigate(-1)}>← Volver</button>
      </div>

      <div className="detail-grid">
        <div className="detail-main">
          <div className="card">
            <h3>Descripción</h3>
            <p className="detail-description">{ticket.description}</p>
          </div>

          <div className="card">
            <h3>Información del ticket</h3>
            <dl className="detail-dl">
              <div>
                <dt>ID</dt>
                <dd>#{ticket.id}</dd>
              </div>
              <div>
                <dt>Estado</dt>
                <dd><StatusBadge status={ticket.status} /></dd>
              </div>
              <div>
                <dt>Prioridad</dt>
                <dd><PriorityBadge priority={ticket.priority} /></dd>
              </div>
              <div>
                <dt>Categoría</dt>
                <dd>{ticket.category}</dd>
              </div>
              <div>
                <dt>Sede</dt>
                <dd>{ticket.sede}</dd>
              </div>
              {ticket.affectedAsset && (
                <div>
                  <dt>Activo afectado</dt>
                  <dd>{ticket.affectedAsset}</dd>
                </div>
              )}
              <div>
                <dt>Creado</dt>
                <dd>
                  {ticket.createdAt
                    ? new Date(ticket.createdAt).toLocaleString('es-CO')
                    : '—'}
                </dd>
              </div>
              {ticket.slaDeadline && (
                <div>
                  <dt>Vencimiento SLA</dt>
                  <dd className={new Date(ticket.slaDeadline) < new Date() ? 'text-danger' : ''}>
                    {new Date(ticket.slaDeadline).toLocaleString('es-CO')}
                  </dd>
                </div>
              )}
              {ticket.assignedTechnicianId && (
                <div>
                  <dt>Técnico asignado</dt>
                  <dd>#{ticket.assignedTechnicianId}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>

        {canUpdateStatus && availableTransitions.length > 0 && (
          <div className="detail-side">
            <div className="card">
              <h3>Actualizar estado</h3>
              {updateSuccess && (
                <div className="alert alert-success">{updateSuccess}</div>
              )}
              {updateError && (
                <div className="alert alert-error">{updateError}</div>
              )}
              <form onSubmit={handleStatusUpdate} className="update-form">
                <div className="form-group">
                  <label>Nuevo estado</label>
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    disabled={updating}
                  >
                    {availableTransitions.map((s) => (
                      <option key={s} value={s}>{s.replace('_', ' ')}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Observación (opcional)</label>
                  <textarea
                    value={observation}
                    onChange={(e) => setObservation(e.target.value)}
                    placeholder="Escribe una observación..."
                    rows={3}
                    disabled={updating}
                  />
                </div>
                <button type="submit" className="btn-primary btn-block" disabled={updating}>
                  {updating ? <span className="spinner-inline" /> : 'Guardar cambio'}
                </button>
              </form>
            </div>
          </div>
        )}

        {!canUpdateStatus && availableTransitions.length > 0 && (
          <div className="detail-side">
            <div className="card">
              <h3>Estado actual</h3>
              <StatusBadge status={ticket.status} />
              <p className="text-muted" style={{ marginTop: '0.75rem', fontSize: '0.875rem' }}>
                Solo técnicos y administradores pueden actualizar el estado.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
