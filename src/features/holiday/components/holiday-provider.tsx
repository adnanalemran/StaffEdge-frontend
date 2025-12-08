import React from 'react'
import useDialogState from '@/hooks/use-dialog-state'

type HolidayDialogType = 'add' | 'edit' | 'delete'

type HolidayContextType = {
  open: HolidayDialogType | null
  setOpen: (str: HolidayDialogType | null) => void
}

const HolidayContext = React.createContext<HolidayContextType | null>(null)

export function HolidayProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useDialogState<HolidayDialogType>(null)

  return (
    <HolidayContext.Provider value={{ open, setOpen }}>
      {children}
    </HolidayContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useHoliday = () => {
  const holidayContext = React.useContext(HolidayContext)

  if (!holidayContext) {
    throw new Error('useHoliday has to be used within <HolidayProvider>')
  }

  return holidayContext
}

