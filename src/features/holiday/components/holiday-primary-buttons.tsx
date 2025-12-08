import { CalendarPlus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useHoliday } from './holiday-provider'

export function HolidayPrimaryButtons() {
  const { setOpen } = useHoliday()
  return (
    <div className='flex gap-2'>
      <Button className='space-x-1' onClick={() => setOpen('add')}>
        <span>Add Holiday</span> <CalendarPlus size={18} />
      </Button>
    </div>
  )
}

