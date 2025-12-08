import { CalendarPlus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useLeave } from './leave-provider'

export function LeavePrimaryButtons() {
  const { setOpen } = useLeave()
  return (
    <div className='flex gap-2'>
      <Button className='space-x-1' onClick={() => setOpen('add')}>
        <span>Add Leave</span> <CalendarPlus size={18} />
      </Button>
    </div>
  )
}

