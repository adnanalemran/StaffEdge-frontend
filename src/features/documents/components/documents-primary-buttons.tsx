import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useDocuments } from './documents-provider'

export function DocumentsPrimaryButtons() {
  const { setOpen } = useDocuments()
  return (
    <Button className='space-x-1' onClick={() => setOpen('add')}>
      <span>Upload Document</span> <Plus size={18} />
    </Button>
  )
}

