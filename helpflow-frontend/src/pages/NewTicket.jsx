import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createTicket } from '../api/tickets'
import '../styles/NewTicket.css'

const CATEGORIES = ['HARDWARE', 'SOFTWARE', 'RED', 'ACCESOS', 'OTRO']
const PRIORITIES = ['BAJA', 'MEDIA', 'ALTA', 'CRÍTICA']

export default function NewTicket() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'HARDWARE',
    priority: 'MEDIA',
    sede: '',
    affectedAsset: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const payload = { ...form }
      if (!payload.affectedAsset) delete payload.affectedAsset
      const ticket = await createTicket(payload)
      navigate(`/tickets/${ticket.id}`)
    } catch (err) {
      if (err.response?.status === 403) {
        setError('No tienes permisos para crear tickets.')
      } else if (err.response?.data?.message) {
        setError(err.response.data.message)
      } else {
        setError('No se pudo crear el ticket. Verifica los datos e intenta de nuevo.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Nuevo ticket</h1>
          <p className="page-subtitle">Registra un nuevo requerimiento de soporte técnico</p>
        </div>
        <button className="btn-secondary" onClick={() => navigate(-1)}>← Volver</button>
      </div>

      <div className="form-card">
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="ticket-form" noValidate>
          <div className="form-group">
            <label htmlFor="title">Título <span className="required">*</span></label>
            <input
              id="title"
              name="title"
              type="text"
              placeholder="Describe brevemente el problema"
              value={form.title}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Descripción <span className="required">*</span></label>
            <textarea
              id="description"
              name="description"
              placeholder="Describe el problema con detalle: qué ocurrió, cuándo, qué equipos están involucrados..."
              value={form.description}
              onChange={handleChange}
              required
              rows={5}
              disabled={loading}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="category">Categoría <span className="required">*</span></label>
              <select
                id="category"
                name="category"
                value={form.category}
                onChange={handleChange}
                required
                disabled={loading}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="priority">Prioridad <span className="required">*</span></label>
              <select
                id="priority"
                name="priority"
                value={form.priority}
                onChange={handleChange}
                required
                disabled={loading}
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="sede">Sede <span className="required">*</span></label>
              <input
                id="sede"
                name="sede"
                type="text"
                placeholder="Ej: Bogotá, Medellín, Cali..."
                value={form.sede}
                onChange={handleChange}
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="affectedAsset">Activo afectado</label>
              <input
                id="affectedAsset"
                name="affectedAsset"
                type="text"
                placeholder="Ej: PC-001, Servidor-DB, Impresora-02"
                value={form.affectedAsset}
                onChange={handleChange}
                disabled={loading}
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={() => navigate(-1)} disabled={loading}>
              Cancelar
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? <span className="spinner-inline" /> : '✔ Crear ticket'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
