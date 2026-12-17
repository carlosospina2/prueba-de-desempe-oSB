import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import '../styles/Sidebar.css'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: '▦' },
  { to: '/tickets', label: 'Tickets', icon: '🎫' },
  { to: '/technicians', label: 'Técnicos', icon: '🔧' },
]

const ADMIN_ITEMS = [
  { to: '/users', label: 'Usuarios', icon: '👥' },
]

export default function Sidebar() {
  const { user, signOut, isAdmin } = useAuth()
  const navigate = useNavigate()

  function handleSignOut() {
    signOut()
    navigate('/login')
  }

  const displayName = user?.email?.split('@')[0] ?? 'Usuario'
  const displayRole = user?.role?.replace('ROLE_', '') ?? ''

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="brand-icon">⚡</span>
        <span className="brand-name">HelpFlow</span>
      </div>

      <div className="sidebar-user">
        <div className="user-avatar">{displayName.charAt(0).toUpperCase()}</div>
        <div className="user-info">
          <p className="user-name">{displayName}</p>
          <p className="user-role">{displayRole}</p>
        </div>
      </div>

      <nav className="sidebar-nav">
        <p className="nav-section-label">Principal</p>
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
          >
            <span className="nav-icon">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}

        {isAdmin && (
          <>
            <p className="nav-section-label">Administración</p>
            {ADMIN_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
              >
                <span className="nav-icon">{item.icon}</span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </>
        )}
      </nav>

      <button className="sidebar-logout" onClick={handleSignOut}>
        <span>🚪</span>
        <span>Cerrar sesión</span>
      </button>
    </aside>
  )
}
