import { LeaveAddDialog } from './leave-add-dialog'
import { useLeave } from './leave-provider'

export function LeaveDialogs() {
  const { open, setOpen } = useLeave()
  return (
    <>
      <LeaveAddDialog
        key='leave-add'
        open={open === 'add'}
        onOpenChange={(state) => setOpen(state ? 'add' : null)}
      />
    </>
  )
}

