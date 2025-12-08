import { AnnouncementDialog } from './announcement-dialog'
import { DeleteDialog } from './delete-dialog'
import { useAnnouncements } from './announcements-provider'

export function AnnouncementsDialogs() {
  const { open, setOpen, currentRow, setCurrentRow } = useAnnouncements()
  return (
    <>
      <AnnouncementDialog
        key='announcement-add'
        open={open === 'add'}
        onOpenChange={() => setOpen('add')}
      />

      {currentRow && (
        <>
          <AnnouncementDialog
            key={`announcement-edit-${currentRow.id}`}
            announcement={currentRow}
            open={open === 'edit'}
            onOpenChange={() => {
              setOpen('edit')
              setTimeout(() => {
                setCurrentRow(null)
              }, 500)
            }}
          />

          <DeleteDialog
            key={`announcement-delete-${currentRow.id}`}
            open={open === 'delete'}
            onOpenChange={() => {
              setOpen('delete')
              setTimeout(() => {
                setCurrentRow(null)
              }, 500)
            }}
            announcement={currentRow}
          />
        </>
      )}
    </>
  )
}

