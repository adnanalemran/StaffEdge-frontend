import { useState, useLayoutEffect } from 'react'

const useAuth = () => {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('user')
    if (!storedUser) return null
    try {
      return JSON.parse(storedUser)
    } catch (error) {
      console.error('Error parsing user data from localStorage:', error)
      localStorage.removeItem('user') // Remove corrupted data
      return null
    }
  })

  const isAuth = () => {
    return localStorage.getItem('token') !== null
  }

  const getToken = () => {
    return localStorage.getItem('token')
  }

  const getRole = () => {
    const storedUser = localStorage.getItem('user')
    if (!storedUser) return 0
    try {
      const user = JSON.parse(storedUser)
      return user.role || 0
    } catch (error) {
      console.error('Error parsing user data from localStorage:', error)
      return 0
    }
  }

  const setToken = (token: string) => {
    localStorage.setItem('token', token)
  }

  const removeToken = () => {
    localStorage.removeItem('token')
  }

  const storeUser = (user: object) => {
    localStorage.setItem('user', JSON.stringify(user))
    setUser(user)
  }

  const removeUser = () => {
    localStorage.removeItem('user')
    setUser(null)
  }

  useLayoutEffect(() => {
    const storedUser = localStorage.getItem('user')
    if (!storedUser) {
      setUser(null)
      return
    }
    try {
      setUser(JSON.parse(storedUser))
    } catch (error) {
      console.error('Error parsing user data from localStorage:', error)
      localStorage.removeItem('user') // Remove corrupted data
      setUser(null)
    }
  }, [])

  return {
    isAuth,
    getToken,
    setToken,
    storeUser,
    removeUser,
    removeToken,
    user,
    setUser,
    getRole,
  }
}

export default useAuth
