import { toast } from 'sonner'

export function showSubmittedData(
  _data: any = 'Update',
  title: string = 'Update'
) {
  toast.message(title)
}
