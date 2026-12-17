import api from './axios'

export const getUsers = () => api.get('/api/users').then((r) => r.data)
