import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Edit, Trash2, Calendar, Clock, FileText } from 'lucide-react'
import { format } from 'date-fns'
import { toast } from 'sonner'
import http from '@/hooks/http'
import useAuth from '@/hooks/useAuth'
import { useRole } from '@/hooks/useRole'
import { TimesheetForm } from './timesheet-form'

interface Timesheet {
  id: number
  date: string
  workingHours: number
  task: string
  comment?: string
  category: number // Backend sends enum as number
  userId: number
  user?: {
    name: string
    email: string
  }
  createdDate: string
  updatedDate?: string
}

// Map enum values to display strings
const categoryDisplayMap = {
  1: 'Absent',
  2: 'Present', 
  3: 'Leave'
} as const

export function TimesheetList() {
  const [timesheets, setTimesheets] = useState<Timesheet[]>([])
  const [loading, setLoading] = useState(true)
  const [editingTimesheet, setEditingTimesheet] = useState<Timesheet | null>(null)
  const { user } = useAuth()
  const { isAdmin, canEditOwnTasks } = useRole()

  const fetchTimesheets = async () => {
    try {
      setLoading(true)
      const response = await http.get('/api/timesheet/getall')
      setTimesheets(response.data.data || [])
    } catch (error: any) {
      toast.error('Failed to fetch timesheets')
      console.error('Error fetching timesheets:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTimesheets()
  }, [])

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this timesheet?')) return

    try {
      await http.delete(`/api/timesheet/delete/${id}`)
      toast.success('Timesheet deleted successfully')
      fetchTimesheets()
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Failed to delete timesheet')
    }
  }

  const canEdit = (timesheet: Timesheet) => {
    return isAdmin || (canEditOwnTasks && timesheet.userId === user?.id)
  }

  const canDelete = (timesheet: Timesheet) => {
    return isAdmin || timesheet.userId === user?.id
  }

  const getCategoryBadge = (category: number) => {
    const categoryName = categoryDisplayMap[category as keyof typeof categoryDisplayMap] || 'Unknown'
    const variants = {
      Present: 'default',
      Absent: 'destructive',
      Leave: 'secondary'
    } as const

    return (
      <Badge variant={variants[categoryName as keyof typeof variants] || 'default'}>
        {categoryName}
      </Badge>
    )
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Timesheets</CardTitle>
          <CardDescription>Loading timesheet data...</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Timesheets
        </CardTitle>
        <CardDescription>
          {isAdmin ? 'All employee timesheets' : 'Your daily work records'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {timesheets.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No timesheets found</p>
            <p className="text-sm">Start by adding your first timesheet entry</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Hours</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Task</TableHead>
                  {isAdmin && <TableHead>Employee</TableHead>}
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {timesheets.map((timesheet) => (
                  <TableRow key={timesheet.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        {format(new Date(timesheet.date), 'MMM dd, yyyy')}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        {timesheet.workingHours}h
                      </div>
                    </TableCell>
                    <TableCell>
                      {getCategoryBadge(timesheet.category)}
                    </TableCell>
                    <TableCell className="max-w-xs">
                      <div className="truncate" title={timesheet.task}>
                        {timesheet.task}
                      </div>
                      {timesheet.comment && (
                        <div className="text-sm text-muted-foreground truncate" title={timesheet.comment}>
                          {timesheet.comment}
                        </div>
                      )}
                    </TableCell>
                    {isAdmin && (
                      <TableCell>
                        {timesheet.user?.name || 'Unknown'}
                      </TableCell>
                    )}
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {canEdit(timesheet) && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setEditingTimesheet(timesheet)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        )}
                        {canDelete(timesheet) && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(timesheet.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>

      {editingTimesheet && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background p-6 rounded-lg max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-semibold mb-4">Edit Timesheet</h2>
            <TimesheetForm 
              onClose={() => setEditingTimesheet(null)}
              editingTimesheet={editingTimesheet}
              onSuccess={() => {
                setEditingTimesheet(null)
                fetchTimesheets()
              }}
            />
          </div>
        </div>
      )}
    </Card>
  )
} 