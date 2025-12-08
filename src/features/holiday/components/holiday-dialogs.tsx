import { HolidayAddDialog } from './holiday-add-dialog'
import { useHoliday } from './holiday-provider'

export function HolidayDialogs() {
  const { open, setOpen } = useHoliday()
  return (
    <>
      <HolidayAddDialog
        key='holiday-add'
        open={open === 'add'}
        onOpenChange={(state) => setOpen(state ? 'add' : null)}
      />
    </>
  )
}

