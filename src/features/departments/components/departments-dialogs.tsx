import { DepartmentDialog } from './department-dialog'
import { DeleteDialog } from './delete-dialog'
import { useDepartments } from './departments-provider'

export function DepartmentsDialogs() {
  const { open, setOpen, currentRow, setCurrentRow } = useDepartments()
  return (
    <>
      <DepartmentDialog
        key='department-add'
        open={open === 'add'}
        onOpenChange={() => setOpen('add')}
      />

      {currentRow && (
        <>
          <DepartmentDialog
            key={`department-edit-${currentRow.id}`}
            department={currentRow}
            open={open === 'edit'}
            onOpenChange={() => {
              setOpen('edit')
              setTimeout(() => {
                setCurrentRow(null)
              }, 500)
            }}
          />

          <DeleteDialog
            key={`department-delete-${currentRow.id}`}
            open={open === 'delete'}
            onOpenChange={() => {
              setOpen('delete')
              setTimeout(() => {
                setCurrentRow(null)
              }, 500)
            }}
            department={currentRow}
          />
        </>
      )}
    </>
  )
}

