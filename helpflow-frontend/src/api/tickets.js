import api from './axios'

export const getTickets = () => api.get('/api/tickets').then((r) => r.data)

export const getMyTickets = () => api.get('/api/tickets/my').then((r) => r.data)

export const getTicketById = (id) => api.get(`/api/tickets/${id}`).then((r) => r.data)

export const createTicket = (payload) =>
  api.post('/api/tickets', payload).then((r) => r.data)

export const updateTicketStatus = (id, newStatus, observation = '') =>
  api.patch(`/api/tickets/${id}/status`, { newStatus, observation }).then((r) => r.data)
