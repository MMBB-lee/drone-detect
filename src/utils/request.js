import axios from 'axios'

const request = axios.create({
  baseURL: 'http://localhost:8000/api/v1',
  timeout: 60000
})

request.interceptors.request.use(
  config => config,
  error => Promise.reject(error)
)

request.interceptors.response.use(
  response => response.data,
  error => {
    let msg = '请求失败'
    const detail = error.response?.data?.detail
    if (typeof detail === 'string') {
      msg = detail
    } else if (Array.isArray(detail)) {
      msg = detail.map(d => d.msg || JSON.stringify(d)).join('; ')
    } else if (error.message) {
      msg = error.message
    }
    console.error('API 错误:', msg)
    return Promise.reject(new Error(msg))
  }
)

export default request