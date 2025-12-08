import React, { useState } from 'react'
import useDialogState from '@/hooks/use-dialog-state'
import { type Announcement } from '../types'

type AnnouncementsDialogType = 'add' | 'edit' | 'delete'

type AnnouncementsContextType = {
  open: AnnouncementsDialogType | null
  setOpen: (str: AnnouncementsDialogType | null) => void
  currentRow: Announcement | null
  setCurrentRow: React.Dispatch<React.SetStateAction<Announcement | null>>
}

const AnnouncementsContext = React.createContext<AnnouncementsContextType | null>(
  null
)

export function AnnouncementsProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [open, setOpen] = useDialogState<AnnouncementsDialogType>(null)
  const [currentRow, setCurrentRow] = useState<Announcement | null>(null)

  return (
    <AnnouncementsContext.Provider
      value={{ open, setOpen, currentRow, setCurrentRow }}
    >
      {children}
    </AnnouncementsContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAnnouncements = () => {
  const announcementsContext = React.useContext(AnnouncementsContext)

  if (!announcementsContext) {
    throw new Error(
      'useAnnouncements has to be used within <AnnouncementsContext>'
    )
  }

  return announcementsContext
}

