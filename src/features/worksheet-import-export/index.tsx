import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { Upload, Download, FileText, AlertCircle, CheckCircle2, Loader2, FileSpreadsheet, FileDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { HeaderActions } from '@/components/header-actions'
import http from '@/utils/BaseURL'
import { toast } from 'sonner'
import { format } from 'date-fns'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

interface ImportResult {
  totalRows: number
  successCount: number
  errorCount: number
  errors: string[]
  importedRecords: WorkSheetRecord[]
}

interface WorkSheetRecord {
  id: number
  employeeId: number
  employeeName?: string
  date: string
  task: string
  workingHours: number
  workLocation: string
}

export function WorksheetImportExport() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [importResult, setImportResult] = useState<ImportResult | null>(null)
  const [showResultDialog, setShowResultDialog] = useState(false)
  const [startDate, setStartDate] = useState<string>('')
  const [endDate, setEndDate] = useState<string>('')

  // Fetch all work sheets
  const { data: workSheets = [], isLoading, refetch } = useQuery<WorkSheetRecord[]>({
    queryKey: ['workSheets', startDate, endDate],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (startDate) params.append('startDate', startDate)
      if (endDate) params.append('endDate', endDate)
      
      const res = await http.get(`/WorkSheet?${params.toString()}`)
      return res.data || []
    },
  })

  // Import mutation
  const importMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData()
      formData.append('file', file)

      const res = await http.post('/WorkSheet/import', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })

      return res.data.data as ImportResult
    },
    onSuccess: (data) => {
      setImportResult(data)
      setShowResultDialog(true)
      setSelectedFile(null)
      refetch()
      toast.success(`Import completed: ${data.successCount} records imported`)
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Import failed')
    },
  })

  // Export mutation
  const exportMutation = useMutation({
    mutationFn: async () => {
      const params = new URLSearchParams()
      if (startDate) params.append('startDate', startDate)
      if (endDate) params.append('endDate', endDate)

      const res = await http.get(`/WorkSheet/export?${params.toString()}`, {
        responseType: 'blob',
      })

      return res.data
    },
    onSuccess: (blob) => {
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `worksheet-export-${format(new Date(), 'yyyyMMdd-HHmmss')}.csv`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
      toast.success('Export completed successfully')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Export failed')
    },
  })

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const extension = file.name.split('.').pop()?.toLowerCase()
      if (extension !== 'csv') {
        toast.error('Please select a CSV file')
        return
      }
      setSelectedFile(file)
    }
  }

  const handleImport = () => {
    if (!selectedFile) {
      toast.error('Please select a file to import')
      return
    }
    importMutation.mutate(selectedFile)
  }

  const handleExport = () => {
    exportMutation.mutate()
  }

  const handleDownloadSample = () => {
    const sampleCsv = `EmployeeId,Date,Task,WorkingHours,WorkLocation
1,2026-01-28,Project Development,8.0,office
2,2026-01-28,Code Review,6.5,remote
1,2026-01-29,Client Meeting,4.0,office
2,2026-01-29,Bug Fixing,7.5,office
3,2026-01-28,Documentation,5.0,remote
3,2026-01-29,Testing,6.0,office`

    const blob = new Blob([sampleCsv], { type: 'text/csv;charset=utf-8;' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'worksheet-sample.csv'
    document.body.appendChild(a)
    a.click()
    window.URL.revokeObjectURL(url)
    document.body.removeChild(a)
    toast.success('Sample CSV downloaded')
  }

  return (
    <>
      <Header>
        <HeaderActions />
      </Header>
      <Main className='flex flex-1 flex-col gap-4 sm:gap-6'>
        <div>
          <h1 className='text-3xl font-bold tracking-tight'>WorkSheet Import/Export</h1>
          <p className='text-muted-foreground mt-1'>
            Import work sheet data from CSV files or export existing data
          </p>
        </div>

        {/* Guide Section */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <FileText className='h-5 w-5' />
              Import Guide
            </CardTitle>
            <CardDescription>
              Instructions for importing third-party data into the system
            </CardDescription>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div>
              <h3 className='font-semibold mb-2'>CSV File Format</h3>
              <p className='text-sm text-muted-foreground mb-2'>
                Your CSV file must have the following columns (in order):
              </p>
              <div className='bg-muted p-3 rounded-md font-mono text-sm'>
                EmployeeId, Date, Task, WorkingHours, WorkLocation
              </div>
            </div>

            <div>
              <h3 className='font-semibold mb-2'>Column Details</h3>
              <ul className='text-sm space-y-1 list-disc list-inside text-muted-foreground'>
                <li><strong>EmployeeId:</strong> The ID of the employee (must exist in the system)</li>
                <li><strong>Date:</strong> Date in format YYYY-MM-DD (e.g., 2026-01-28)</li>
                <li><strong>Task:</strong> Description of the work task</li>
                <li><strong>WorkingHours:</strong> Number of hours worked (decimal, e.g., 8.5)</li>
                <li><strong>WorkLocation:</strong> Location (office or remote) - optional, defaults to "office"</li>
              </ul>
            </div>

            <div>
              <h3 className='font-semibold mb-2'>Example CSV Content</h3>
              <div className='bg-muted p-3 rounded-md font-mono text-xs overflow-x-auto'>
                <pre>{`EmployeeId,Date,Task,WorkingHours,WorkLocation
1,2026-01-28,Project Development,8.0,office
2,2026-01-28,Code Review,6.5,remote
1,2026-01-29,Client Meeting,4.0,office`}</pre>
              </div>
            </div>

            <Alert>
              <AlertCircle className='h-4 w-4' />
              <AlertTitle>Important Notes</AlertTitle>
              <AlertDescription>
                <ul className='list-disc list-inside space-y-1 mt-2'>
                  <li>Duplicate records (same EmployeeId, Date, and Task) will be skipped</li>
                  <li>Employee IDs must exist in the system before importing</li>
                  <li>Maximum file size: 10MB</li>
                  <li>Only CSV format is currently supported</li>
                </ul>
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>

        {/* Import Section */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <Upload className='h-5 w-5' />
              Import Data
            </CardTitle>
            <CardDescription>
              Upload a CSV file to import work sheet records
            </CardDescription>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='space-y-2'>
              <Label htmlFor='file-upload'>Select CSV File</Label>
              <Input
                id='file-upload'
                type='file'
                accept='.csv'
                onChange={handleFileSelect}
                disabled={importMutation.isPending}
              />
              {selectedFile && (
                <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                  <FileSpreadsheet className='h-4 w-4' />
                  {selectedFile.name} ({(selectedFile.size / 1024).toFixed(2)} KB)
                </div>
              )}
            </div>

            <div className='flex flex-col sm:flex-row gap-2'>
              <Button
                onClick={handleImport}
                disabled={!selectedFile || importMutation.isPending}
                className='w-full sm:w-auto'
              >
                {importMutation.isPending ? (
                  <>
                    <Loader2 className='h-4 w-4 mr-2 animate-spin' />
                    Importing...
                  </>
                ) : (
                  <>
                    <Upload className='h-4 w-4 mr-2' />
                    Import File
                  </>
                )}
              </Button>
              <Button
                onClick={handleDownloadSample}
                variant='outline'
                className='w-full sm:w-auto'
              >
                <FileDown className='h-4 w-4 mr-2' />
                Download Sample CSV
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Export Section */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <Download className='h-5 w-5' />
              Export Data
            </CardTitle>
            <CardDescription>
              Export work sheet data to CSV file
            </CardDescription>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='grid gap-4 md:grid-cols-2'>
              <div className='space-y-2'>
                <Label htmlFor='start-date'>Start Date (Optional)</Label>
                <Input
                  id='start-date'
                  type='date'
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div className='space-y-2'>
                <Label htmlFor='end-date'>End Date (Optional)</Label>
                <Input
                  id='end-date'
                  type='date'
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>

            <Button
              onClick={handleExport}
              disabled={exportMutation.isPending}
              variant='outline'
              className='w-full sm:w-auto'
            >
              {exportMutation.isPending ? (
                <>
                  <Loader2 className='h-4 w-4 mr-2 animate-spin' />
                  Exporting...
                </>
              ) : (
                <>
                  <Download className='h-4 w-4 mr-2' />
                  Export to CSV
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Data Preview */}
        <Card>
          <CardHeader>
            <CardTitle>WorkSheet Records</CardTitle>
            <CardDescription>
              {workSheets.length} record(s) found
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className='flex items-center justify-center py-8'>
                <Loader2 className='h-6 w-6 animate-spin' />
              </div>
            ) : workSheets.length === 0 ? (
              <div className='text-center py-8 text-muted-foreground'>
                No work sheet records found
              </div>
            ) : (
              <div className='overflow-x-auto'>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Employee</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Task</TableHead>
                      <TableHead>Hours</TableHead>
                      <TableHead>Location</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {workSheets.map((record) => (
                      <TableRow key={record.id}>
                        <TableCell>
                          {record.employeeName || `ID: ${record.employeeId}`}
                        </TableCell>
                        <TableCell>
                          {format(new Date(record.date), 'MMM dd, yyyy')}
                        </TableCell>
                        <TableCell className='max-w-[300px] truncate'>
                          {record.task}
                        </TableCell>
                        <TableCell>{record.workingHours}h</TableCell>
                        <TableCell>
                          <Badge variant='outline'>{record.workLocation}</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Import Result Dialog */}
        <Dialog open={showResultDialog} onOpenChange={setShowResultDialog}>
          <DialogContent className='max-w-2xl max-h-[80vh] overflow-y-auto'>
            <DialogHeader>
              <DialogTitle>Import Results</DialogTitle>
              <DialogDescription>
                Import process completed. Review the results below.
              </DialogDescription>
            </DialogHeader>

            {importResult && (
              <div className='space-y-4'>
                <div className='grid gap-4 md:grid-cols-3'>
                  <div className='flex items-center gap-2'>
                    <FileText className='h-4 w-4 text-muted-foreground' />
                    <div>
                      <div className='text-sm text-muted-foreground'>Total Rows</div>
                      <div className='text-lg font-semibold'>{importResult.totalRows}</div>
                    </div>
                  </div>
                  <div className='flex items-center gap-2'>
                    <CheckCircle2 className='h-4 w-4 text-green-600' />
                    <div>
                      <div className='text-sm text-muted-foreground'>Success</div>
                      <div className='text-lg font-semibold text-green-600'>
                        {importResult.successCount}
                      </div>
                    </div>
                  </div>
                  <div className='flex items-center gap-2'>
                    <AlertCircle className='h-4 w-4 text-red-600' />
                    <div>
                      <div className='text-sm text-muted-foreground'>Errors</div>
                      <div className='text-lg font-semibold text-red-600'>
                        {importResult.errorCount}
                      </div>
                    </div>
                  </div>
                </div>

                {importResult.errors.length > 0 && (
                  <Alert variant='destructive'>
                    <AlertCircle className='h-4 w-4' />
                    <AlertTitle>Errors</AlertTitle>
                    <AlertDescription>
                      <ul className='list-disc list-inside space-y-1 mt-2 max-h-40 overflow-y-auto'>
                        {importResult.errors.map((error, index) => (
                          <li key={index} className='text-sm'>{error}</li>
                        ))}
                      </ul>
                    </AlertDescription>
                  </Alert>
                )}

                {importResult.importedRecords.length > 0 && (
                  <div>
                    <h4 className='font-semibold mb-2'>Imported Records ({importResult.importedRecords.length})</h4>
                    <div className='border rounded-md max-h-60 overflow-y-auto'>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Employee</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Task</TableHead>
                            <TableHead>Hours</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {importResult.importedRecords.slice(0, 10).map((record) => (
                            <TableRow key={record.id}>
                              <TableCell>{record.employeeName || `ID: ${record.employeeId}`}</TableCell>
                              <TableCell>{format(new Date(record.date), 'MMM dd, yyyy')}</TableCell>
                              <TableCell className='max-w-[200px] truncate'>{record.task}</TableCell>
                              <TableCell>{record.workingHours}h</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                      {importResult.importedRecords.length > 10 && (
                        <div className='p-2 text-sm text-muted-foreground text-center'>
                          ... and {importResult.importedRecords.length - 10} more records
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </Main>
    </>
  )
}
