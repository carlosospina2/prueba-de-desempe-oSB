import { useEffect, useState } from 'react'
import { getUsers } from '../api/users'
import { useAuth } from '../context/AuthContext'
import '../styles/Users.css'

export default function Users() {
  const { isAdmin } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (!isAdmin) {
      setError('Solo los administradores pueden ver esta sección.')
      setLoading(false)
      return
    }
    getUsers()
      .then(setUsers)
      .catch((err) => {
        if (err.response?.status === 403) {
          setError('No tienes permisos para ver esta sección.')
        } else {
          setError('No se pudo cargar la lista de usuarios.')
        }
      })
      .finally(() => setLoading(false))
  }, [isAdmin])

  const filtered = users.filter((u) => {
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return (
      u.name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.sede?.toLowerCase().includes(q) ||
      u.area?.toLowerCase().includes(q)
    )
  })

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Usuarios</h1>
          <p className="page-subtitle">{users.length} usuarios registrados</p>
        </div>
      </div>

      {!loading && !error && (
        <div className="toolbar">
          <input
            className="search-input"
            type="text"
            placeholder="Buscar por nombre, correo, sede o área..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      )}

      {loading ? (
        <div className="loading-state">
          <div className="spinner" />
          <p>Cargando usuarios...</p>
        </div>
      ) : error ? (
        <div className="alert alert-error">{error}</div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <p>No se encontraron usuarios.</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Nombre</th>
                <th>Documento</th>
                <th>Correo</th>
                <th>Sede</th>
                <th>Área</th>
                <th>Rol</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td className="user-name">{u.name}</td>
                  <td>{u.document}</td>
                  <td className="text-muted">{u.email}</td>
                  <td>{u.sede}</td>
                  <td>{u.area}</td>
                  <td>
                    <span className="role-tag">{u.role}</span>
                  </td>
                  <td>
                    <span className={`badge ${u.status === 'ACTIVO' ? 'status-open' : 'status-cancelled'}`}>
                      {u.status}
                    </span>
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
