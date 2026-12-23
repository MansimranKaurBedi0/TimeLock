import { api } from './client.js'

const post = (path, body) => api(`/auth/${path}`, { method: 'POST', body })

export const getMe = () => api('/auth/me')
export const signup = (values) => post('signup', values)
export const login = (values) => post('login', values)
export const logout = () => post('logout')
export const verifyEmail = (token) => post('verify-email', { token })
export const resendVerification = () => post('resend-verification')
export const forgotPassword = (email) => post('forgot-password', { email })
export const resetPassword = (values) => post('reset-password', values)
