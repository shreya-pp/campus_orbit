import axios from 'axios'

const configuredApiUrl = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').trim()
const apiOrigin = /^https?:\/\//i.test(configuredApiUrl) ? configuredApiUrl : `https://${configuredApiUrl}`
const normalizedApiUrl = apiOrigin.replace(/\/+$/, '')

const api = axios.create({
  baseURL: normalizedApiUrl.endsWith('/api') ? normalizedApiUrl : `${normalizedApiUrl}/api`,
  headers: { 'Content-Type': 'application/json' }
})

api.interceptors.request.use((config) => {
  const token = window.sessionStorage.getItem('campusorbit.token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export default api
