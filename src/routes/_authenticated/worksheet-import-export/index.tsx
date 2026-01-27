import { createFileRoute } from '@tanstack/react-router'
import { WorksheetImportExport } from '@/features/worksheet-import-export'

export const Route = createFileRoute('/_authenticated/worksheet-import-export/')({
  component: WorksheetImportExport,
})
