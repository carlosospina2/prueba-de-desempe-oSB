import '../styles/StatusBadge.css'

const STATUS_CONFIG = {
  ABIERTO:     { label: 'Abierto',      cls: 'status-open' },
  ASIGNADO:    { label: 'Asignado',     cls: 'status-assigned' },
  EN_PROGRESO: { label: 'En progreso',  cls: 'status-progress' },
  RESUELTO:    { label: 'Resuelto',     cls: 'status-resolved' },
  CERRADO:     { label: 'Cerrado',      cls: 'status-closed' },
  CANCELADO:   { label: 'Cancelado',    cls: 'status-cancelled' },
}

const PRIORITY_CONFIG = {
  BAJA:    { label: 'Baja',    cls: 'priority-low' },
  MEDIA:   { label: 'Media',   cls: 'priority-medium' },
  ALTA:    { label: 'Alta',    cls: 'priority-high' },
  'CRÍTICA': { label: 'Crítica', cls: 'priority-critical' },
}

export function StatusBadge({ status }) {
  const config = STATUS_CONFIG[status] ?? { label: status, cls: 'status-open' }
  return <span className={`badge ${config.cls}`}>{config.label}</span>
}

export function PriorityBadge({ priority }) {
  const config = PRIORITY_CONFIG[priority] ?? { label: priority, cls: 'priority-low' }
  return <span className={`badge ${config.cls}`}>{config.label}</span>
}
