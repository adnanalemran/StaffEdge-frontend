import { create } from 'zustand'
import { getCookie, setCookie, removeCookie } from '@/lib/cookies'

const ACCESS_TOKEN = 'thisisjustarandomstring'

export interface ApiUser {
  id: number
  name: string
  email: string
  genderId: number | null
  genderName: string | null
  bio: string | null
  phoneNumber: string | null
  alternatePhone: string | null
  address: string | null
  nationality: string | null
  nidOrPassport: string | null
  userRole: number
  maritalStatus: number
  employmentType: string | null
  supervisorId: number | null
  emergencyContactName: string | null
  emergencyContactPhone: string | null
  emergencyRelation: string | null
  isActive: boolean
  jobTitle: string | null
  department: string | null
  officeLocation: string | null
  hireDate: string | null
  probationEndDate: string | null
  salary: string | null
  workShift: string | null
  createdAt: string
}

interface AuthState {
  auth: {
    user: ApiUser | null
    setUser: (user: ApiUser | null) => void
    accessToken: string
    setAccessToken: (accessToken: string) => void
    resetAccessToken: () => void
    reset: () => void
  }
}
 

export const useAuthStore = create<AuthState>()((set) => {
  const cookieState = getCookie(ACCESS_TOKEN)
  const initToken = cookieState ? JSON.parse(cookieState) : ''
  return {
    auth: {
      user: null,
      setUser: (user) =>
        set((state) => ({ ...state, auth: { ...state.auth, user } })),
      accessToken: initToken,
      setAccessToken: (accessToken) =>
        set((state) => {
          setCookie(ACCESS_TOKEN, JSON.stringify(accessToken))
          return { ...state, auth: { ...state.auth, accessToken } }
        }),
      resetAccessToken: () =>
        set((state) => {
          removeCookie(ACCESS_TOKEN)
          return { ...state, auth: { ...state.auth, accessToken: '' } }
        }),
      reset: () =>
        set((state) => {
          removeCookie(ACCESS_TOKEN)
          return {
            ...state,
            auth: { ...state.auth, user: null, accessToken: '' },
          }
        }),
    },
  }
})
