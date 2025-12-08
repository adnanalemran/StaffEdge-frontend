import React, { useState } from 'react'
import useDialogState from '@/hooks/use-dialog-state'
import { type Document } from '../types'

type DocumentsDialogType = 'add' | 'edit' | 'delete'

type DocumentsContextType = {
  open: DocumentsDialogType | null
  setOpen: (str: DocumentsDialogType | null) => void
  currentRow: Document | null
  setCurrentRow: React.Dispatch<React.SetStateAction<Document | null>>
}

const DocumentsContext = React.createContext<DocumentsContextType | null>(null)

export function DocumentsProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [open, setOpen] = useDialogState<DocumentsDialogType>(null)
  const [currentRow, setCurrentRow] = useState<Document | null>(null)

  return (
    <DocumentsContext.Provider
      value={{ open, setOpen, currentRow, setCurrentRow }}
    >
      {children}
    </DocumentsContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useDocuments = () => {
  const documentsContext = React.useContext(DocumentsContext)

  if (!documentsContext) {
    throw new Error(
      'useDocuments has to be used within <DocumentsContext>'
    )
  }

  return documentsContext
}

