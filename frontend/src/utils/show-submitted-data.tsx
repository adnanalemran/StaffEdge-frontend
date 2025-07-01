import { toast } from 'sonner'

export function showSubmittedData(
  data: string = 'Upadte',
  title: string = 'Update'
) {
  toast.message(title)
}
