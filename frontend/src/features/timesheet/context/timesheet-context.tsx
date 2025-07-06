import { createContext, useContext, useState, ReactNode } from 'react'
import { Timesheet } from '../types'

interface TimesheetContextType {
  editingTimesheet: Timesheet | null
  deletingTimesheet: Timesheet | null
  isAddModalOpen: boolean
  setEditingTimesheet: (timesheet: Timesheet | null) => void
  setDeletingTimesheet: (timesheet: Timesheet | null) => void
  setIsAddModalOpen: (isOpen: boolean) => void
  refreshData: () => void
  setRefreshData: (callback: () => void) => void
}

const TimesheetContext = createContext<TimesheetContextType | undefined>(undefined)

interface TimesheetProviderProps {
  children: ReactNode
}

export function TimesheetProvider({ children }: TimesheetProviderProps) {
  const [editingTimesheet, setEditingTimesheet] = useState<Timesheet | null>(null)
  const [deletingTimesheet, setDeletingTimesheet] = useState<Timesheet | null>(null)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [refreshData, setRefreshData] = useState<() => void>(() => {})

  const value: TimesheetContextType = {
    editingTimesheet,
    deletingTimesheet,
    isAddModalOpen,
    setEditingTimesheet,
    setDeletingTimesheet,
    setIsAddModalOpen,
    refreshData,
    setRefreshData,
  }

  return (
    <TimesheetContext.Provider value={value}>
      {children}
    </TimesheetContext.Provider>
  )
}

export function useTimesheetContext() {
  const context = useContext(TimesheetContext)
  if (context === undefined) {
    throw new Error('useTimesheetContext must be used within a TimesheetProvider')
  }
  return context
} 