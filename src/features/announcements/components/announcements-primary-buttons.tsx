import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAnnouncements } from './announcements-provider'

export function AnnouncementsPrimaryButtons() {
  const { setOpen } = useAnnouncements()
  return (
    <Button className='space-x-1' onClick={() => setOpen('add')}>
      <span>Create Announcement</span> <Plus size={18} />
    </Button>
  )
}

