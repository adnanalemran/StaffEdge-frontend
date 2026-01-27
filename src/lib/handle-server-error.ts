import { AxiosError } from 'axios'
import { toast } from 'sonner'

export function handleServerError(error: unknown) {
  // eslint-disable-next-line no-console
  if (import.meta.env.DEV) {
    console.error('Server error:', error)
  }

  let errMsg = 'Something went wrong!'

  if (
    error &&
    typeof error === 'object' &&
    'status' in error &&
    Number(error.status) === 204
  ) {
    errMsg = 'Content not found.'
  }

  if (error instanceof AxiosError) {
    const response = error.response
    if (response?.data) {
      // Try to extract meaningful error message from backend response
      if (typeof response.data === 'string') {
        errMsg = response.data
      } else if (response.data.message) {
        errMsg = response.data.message
      } else if (response.data.title) {
        errMsg = response.data.title
      } else if (response.data.detail) {
        errMsg = response.data.detail
      } else if (response.data.error) {
        errMsg = response.data.error
      }
    } else if (error.message) {
      errMsg = error.message
    }

    // Handle specific HTTP status codes
    switch (response?.status) {
      case 400:
        errMsg = errMsg || 'Invalid request. Please check your input.'
        break
      case 401:
        errMsg = errMsg || 'Unauthorized. Please sign in again.'
        break
      case 403:
        errMsg = errMsg || 'Access denied. You do not have permission to perform this action.'
        break
      case 404:
        errMsg = errMsg || 'Resource not found.'
        break
      case 500:
        errMsg = errMsg || 'Internal server error. Please try again later.'
        break
    }
  }

  toast.error(errMsg)
}
