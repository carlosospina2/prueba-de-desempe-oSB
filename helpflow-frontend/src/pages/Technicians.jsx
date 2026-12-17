import { useEffect, useState } from 'react'
import { getTechnicians } from '../api/technicians'
import '../styles/Technicians.css'

function TechnicianCard({ tech }) {
  const isActive = tech.status === 'ACTIVO'
  return (
    <div className={`tech-card ${isActive ? '' : 'tech-inactive'}`}>
      <div className="tech-avatar">
        {tech.name?.charAt(0).toUpperCase() ?? '?'}
      </div>
      <div className="tech-info">
        <h3 className="tech-name">{tech.name}</h3>
        <p className="tech-document">Doc: {tech.document}</p>
        <p className="tech-sede">📍 {tech.sede}</p>
        {tech.supportProfile && (
          <p className="tech-profile">🧩 {tech.supportProfile}</p>
        )}
        {tech.specialties && tech.specialties.length > 0 && (
          <div className="tech-specialties">
            {tech.specialties.map((s) => (
              <span key={s} className="specialty-tag">{s}</span>
            ))}
          </div>
        )}
      </div>
      <div className="tech-status">
        <span className={`badge ${isActive ? 'status-open' : 'status-cancelled'}`}>
          {tech.status}
        </span>
        {tech.affiliationDate && (
          <p className="tech-date text-muted">
            Desde {new Date(tech.affiliationDate).toLocaleDateString('es-CO', {
              year: 'numeric', month: 'short',
            })}
          </p>
        )}
      </div>
    </div>
  )
}

export default function Technicians() {
  const [technicians, setTechnicians] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  useEffect(() => {
    getTechnicians()
      .then(setTechnicians)
      .catch((err) => {
        if (err.response?.status === 403) {
          setError('Solo los administradores pueden ver la lista de técnicos.')
        } else {
          setError('No se pudo cargar la lista de técnicos.')
        }
      })
      .finally(() => setLoading(false))
  }, [])

  const filtered = technicians.filter((t) => {
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return (
      t.name?.toLowerCase().includes(q) ||
      t.sede?.toLowerCase().includes(q) ||
      t.document?.toLowerCase().includes(q) ||
      t.supportProfile?.toLowerCase().includes(q)
    )
  })

  const active = filtered.filter((t) => t.status === 'ACTIVO').length

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Técnicos</h1>
          <p className="page-subtitle">
            {technicians.length} técnicos registrados · {active} activos
          </p>
        </div>
      </div>

      {!loading && !error && (
        <div className="toolbar">
          <input
            className="search-input"
            type="text"
            placeholder="Buscar por nombre, sede o perfil..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      )}

      {loading ? (
        <div className="loading-state">
          <div className="spinner" />
          <p>Cargando técnicos...</p>
        </div>
      ) : error ? (
        <div className="alert alert-error">{error}</div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <p>No se encontraron técnicos.</p>
        </div>
      ) : (
        <div className="tech-grid">
          {filtered.map((tech) => (
            <TechnicianCard key={tech.id} tech={tech} />
          ))}
        </div>
      )}
    </div>
  )
}
