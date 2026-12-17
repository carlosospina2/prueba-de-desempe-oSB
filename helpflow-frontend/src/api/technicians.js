import api from './axios'

export const getTechnicians = () => api.get('/api/technicians').then((r) => r.data)

export const getTechnicianById = (id) => api.get(`/api/technicians/${id}`).then((r) => r.data)
