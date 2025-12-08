import { DocumentDialog } from './document-dialog'
import { DeleteDialog } from './delete-dialog'
import { useDocuments } from './documents-provider'

export function DocumentsDialogs() {
  const { open, setOpen, currentRow, setCurrentRow } = useDocuments()
  return (
    <>
      <DocumentDialog
        key='document-add'
        open={open === 'add'}
        onOpenChange={() => setOpen('add')}
      />

      {currentRow && (
        <>
          <DocumentDialog
            key={`document-edit-${currentRow.id}`}
            document={currentRow}
            open={open === 'edit'}
            onOpenChange={() => {
              setOpen('edit')
              setTimeout(() => {
                setCurrentRow(null)
              }, 500)
            }}
          />

          <DeleteDialog
            key={`document-delete-${currentRow.id}`}
            open={open === 'delete'}
            onOpenChange={() => {
              setOpen('delete')
              setTimeout(() => {
                setCurrentRow(null)
              }, 500)
            }}
            document={currentRow}
          />
        </>
      )}
    </>
  )
}

