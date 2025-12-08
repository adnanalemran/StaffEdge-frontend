import React from 'react'
import useDialogState from '@/hooks/use-dialog-state'

type LeaveDialogType = 'add' | 'edit' | 'delete'

type LeaveContextType = {
  open: LeaveDialogType | null
  setOpen: (str: LeaveDialogType | null) => void
}

const LeaveContext = React.createContext<LeaveContextType | null>(null)

export function LeaveProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useDialogState<LeaveDialogType>(null)

  return (
    <LeaveContext.Provider value={{ open, setOpen }}>
      {children}
    </LeaveContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useLeave = () => {
  const leaveContext = React.useContext(LeaveContext)

  if (!leaveContext) {
    throw new Error('useLeave has to be used within <LeaveProvider>')
  }

  return leaveContext
}

