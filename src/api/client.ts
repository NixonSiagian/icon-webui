import axios from 'axios'

const api = axios.create({
  baseURL: 'http://13.250.35.48:3000',
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message =
      err.response?.data?.message ?? err.message ?? 'Unknown error'
    console.error('[API Error]', message, err)
    return Promise.reject(err)
  }
)

export default api
