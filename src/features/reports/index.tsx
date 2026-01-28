import { useMemo } from 'react'
import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { NotificationBell } from '@/components/notification-bell'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useQuery } from '@tanstack/react-query'
import http from '@/utils/BaseURL'
import { 
  Users, 
  Calendar, 
  Clock, 
  TrendingUp,
  Download
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { format } from 'date-fns'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { toast } from 'sonner'

export function Reports() {
  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const res = await http.get('/Users')
      return res?.data || []
    },
  })

  const { data: leaves = [] } = useQuery({
    queryKey: ['Leave'],
    queryFn: async () => {
      try {
        const res = await http.get('/Leave')
        return res?.data || []
      } catch {
        return []
      }
    },
  })

  const { data: workRecords = [] } = useQuery({
    queryKey: ['WorkDay'],
    queryFn: async () => {
      try {
        const res = await http.get('/WorkDay')
        return res?.data || []
      } catch {
        return []
      }
    },
  })

  // Calculate statistics
  const stats = useMemo(() => {
    const totalEmployees = users.length
    const activeEmployees = users.filter((u: any) => u.isActive).length
    const pendingLeaves = leaves.filter((l: any) => l.status === 'Pending').length
    const approvedLeaves = leaves.filter((l: any) => l.status === 'Approved').length
    const deniedLeaves = leaves.filter((l: any) => l.status === 'Denied').length
    const totalWorkHours = workRecords.reduce((sum: number, record: any) => {
      return sum + (record.hours || 0)
    }, 0)
    const attendanceRate = totalEmployees > 0
      ? ((activeEmployees / totalEmployees) * 100).toFixed(1)
      : '0'
    const avgHoursPerDay = workRecords.length > 0
      ? (totalWorkHours / workRecords.length).toFixed(2)
      : '0'
    const totalDaysWorked = new Set(workRecords.map((r: any) => r.date)).size

    return {
      totalEmployees,
      activeEmployees,
      pendingLeaves,
      approvedLeaves,
      deniedLeaves,
      totalWorkHours,
      attendanceRate,
      avgHoursPerDay,
      totalDaysWorked,
    }
  }, [users, leaves, workRecords])

  const { totalEmployees, activeEmployees, pendingLeaves, approvedLeaves, totalWorkHours } = stats

  const generatePDF = () => {
    try {
      const doc = new jsPDF()
      const pageWidth = doc.internal.pageSize.getWidth()
      const pageHeight = doc.internal.pageSize.getHeight()
      let yPosition = 20

      // Header
      doc.setFontSize(20)
      doc.setFont('helvetica', 'bold')
      doc.text('StaffEdge - Reports & Analytics', pageWidth / 2, yPosition, {
        align: 'center',
      })
      yPosition += 10

      doc.setFontSize(12)
      doc.setFont('helvetica', 'normal')
      doc.text(
        `Generated on: ${format(new Date(), 'MMMM dd, yyyy HH:mm')}`,
        pageWidth / 2,
        yPosition,
        { align: 'center' }
      )
      yPosition += 15

      // Summary Statistics
      doc.setFontSize(16)
      doc.setFont('helvetica', 'bold')
      doc.text('Summary Statistics', 14, yPosition)
      yPosition += 10

      doc.setFontSize(11)
      doc.setFont('helvetica', 'normal')
      const summaryData = [
        ['Total Employees', stats.totalEmployees.toString()],
        ['Active Employees', stats.activeEmployees.toString()],
        ['Inactive Employees', (stats.totalEmployees - stats.activeEmployees).toString()],
        ['Pending Leaves', stats.pendingLeaves.toString()],
        ['Approved Leaves', stats.approvedLeaves.toString()],
        ['Denied Leaves', stats.deniedLeaves.toString()],
        ['Total Work Hours', stats.totalWorkHours.toFixed(1)],
        ['Attendance Rate', `${stats.attendanceRate}%`],
      ]

      autoTable(doc, {
        startY: yPosition,
        head: [['Metric', 'Value']],
        body: summaryData,
        theme: 'striped',
        headStyles: { fillColor: [59, 130, 246] },
        margin: { left: 14, right: 14 },
      })
      yPosition = (doc as any).lastAutoTable?.finalY ? (doc as any).lastAutoTable.finalY + 15 : yPosition + 40

      // Attendance Report
      if (workRecords.length > 0) {
        doc.setFontSize(16)
        doc.setFont('helvetica', 'bold')
        doc.text('Attendance Report', 14, yPosition)
        yPosition += 10

        const attendanceData = [
          ['Total Records', workRecords.length.toString()],
          ['Average Hours per Day', `${stats.avgHoursPerDay} hours`],
          ['Total Days Worked', `${stats.totalDaysWorked} days`],
        ]

        autoTable(doc, {
          startY: yPosition,
          head: [['Metric', 'Value']],
          body: attendanceData,
          theme: 'striped',
          headStyles: { fillColor: [59, 130, 246] },
          margin: { left: 14, right: 14 },
        })
        yPosition = (doc as any).lastAutoTable?.finalY ? (doc as any).lastAutoTable.finalY + 15 : yPosition + 40
      }

      // Leave Report
      if (leaves.length > 0) {
        doc.setFontSize(16)
        doc.setFont('helvetica', 'bold')
        doc.text('Leave Report', 14, yPosition)
        yPosition += 10

        const leaveData = [
          ['Total Leave Requests', leaves.length.toString()],
          ['Approved', stats.approvedLeaves.toString()],
          ['Pending', stats.pendingLeaves.toString()],
          ['Denied', stats.deniedLeaves.toString()],
        ]

        autoTable(doc, {
          startY: yPosition,
          head: [['Status', 'Count']],
          body: leaveData,
          theme: 'striped',
          headStyles: { fillColor: [59, 130, 246] },
          margin: { left: 14, right: 14 },
        })
        yPosition = (doc as any).lastAutoTable?.finalY ? (doc as any).lastAutoTable.finalY + 15 : yPosition + 40
      }

      // Employee List (first 20 employees)
      if (users.length > 0) {
        doc.setFontSize(16)
        doc.setFont('helvetica', 'bold')
        doc.text('Employee List', 14, yPosition)
        yPosition += 10

        const employeeData = users.slice(0, 20).map((user: any) => [
          user.name || 'N/A',
          user.email || 'N/A',
          user.jobTitle || 'N/A',
          user.isActive ? 'Active' : 'Inactive',
        ])

        autoTable(doc, {
          startY: yPosition,
          head: [['Name', 'Email', 'Job Title', 'Status']],
          body: employeeData,
          theme: 'striped',
          headStyles: { fillColor: [59, 130, 246] },
          margin: { left: 14, right: 14 },
          styles: { fontSize: 8 },
        })
        yPosition = (doc as any).lastAutoTable?.finalY ? (doc as any).lastAutoTable.finalY + 10 : yPosition + 50

        if (users.length > 20) {
          doc.setFontSize(10)
          doc.setFont('helvetica', 'italic')
          doc.text(
            `* Showing first 20 of ${users.length} employees`,
            14,
            yPosition
          )
        }
      }

      // Footer
      const totalPages = (doc.internal as any).getNumberOfPages()
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i)
        doc.setFontSize(10)
        doc.setFont('helvetica', 'normal')
        doc.text(
          `Page ${i} of ${totalPages}`,
          pageWidth / 2,
          pageHeight - 10,
          { align: 'center' }
        )
        doc.text(
          'StaffEdge - Staff Management System',
          pageWidth - 14,
          pageHeight - 10,
          { align: 'right' }
        )
      }

      // Save the PDF
      const fileName = `StaffEdge_Report_${format(new Date(), 'yyyy-MM-dd_HH-mm')}.pdf`
      doc.save(fileName)
      toast.success('Report exported successfully as PDF')
    } catch (error: any) {
      if (import.meta.env.DEV) {
        console.error('Error generating PDF:', error)
      }
      toast.error('Failed to generate PDF report')
    }
  }

  return (
    <>
      <Header fixed>
        <Search />
        <div className='ms-auto flex items-center space-x-4'>
          <ThemeSwitch />
          <NotificationBell />
          <ConfigDrawer />
          <ProfileDropdown />
        </div>
      </Header>

      <Main className='flex flex-1 flex-col gap-4 sm:gap-6'>
        <div className='flex flex-wrap items-end justify-between gap-2'>
          <div>
            <h2 className='text-2xl font-bold tracking-tight'>Reports & Analytics</h2>
            <p className='text-muted-foreground'>
              View comprehensive reports and analytics for your organization.
            </p>
          </div>
          <Button variant='outline' onClick={generatePDF}>
            <Download className='h-4 w-4 mr-2' />
            Export Report
          </Button>
        </div>

        {/* Summary Cards */}
        <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-4'>
          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>Total Employees</CardTitle>
              <Users className='h-4 w-4 text-muted-foreground' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold'>{totalEmployees}</div>
              <p className='text-xs text-muted-foreground'>
                {activeEmployees} active employees
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>Pending Leaves</CardTitle>
              <Calendar className='h-4 w-4 text-muted-foreground' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold'>{pendingLeaves}</div>
              <p className='text-xs text-muted-foreground'>
                {approvedLeaves} approved this month
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>Total Work Hours</CardTitle>
              <Clock className='h-4 w-4 text-muted-foreground' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold'>{totalWorkHours.toFixed(1)}</div>
              <p className='text-xs text-muted-foreground'>
                Hours logged this month
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>Attendance Rate</CardTitle>
              <TrendingUp className='h-4 w-4 text-muted-foreground' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold'>
                {totalEmployees > 0
                  ? ((activeEmployees / totalEmployees) * 100).toFixed(1)
                  : 0}
                %
              </div>
              <p className='text-xs text-muted-foreground'>
                Employee engagement
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Reports */}
        <Tabs defaultValue='attendance' className='space-y-4'>
          <TabsList>
            <TabsTrigger value='attendance'>Attendance</TabsTrigger>
            <TabsTrigger value='leaves'>Leaves</TabsTrigger>
            <TabsTrigger value='employees'>Employees</TabsTrigger>
            <TabsTrigger value='performance'>Performance</TabsTrigger>
          </TabsList>
          <TabsContent value='attendance' className='space-y-4'>
            <Card>
              <CardHeader>
                <CardTitle>Attendance Report</CardTitle>
                <CardDescription>
                  Overview of employee attendance for {format(new Date(), 'MMMM yyyy')}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className='space-y-4'>
                  <div className='flex items-center justify-between'>
                    <span className='text-sm'>Total Records</span>
                    <span className='font-semibold'>{workRecords.length}</span>
                  </div>
                  <div className='flex items-center justify-between'>
                    <span className='text-sm'>Average Hours per Day</span>
                    <span className='font-semibold'>
                      {workRecords.length > 0
                        ? (totalWorkHours / workRecords.length).toFixed(2)
                        : 0}{' '}
                      hours
                    </span>
                  </div>
                  <div className='flex items-center justify-between'>
                    <span className='text-sm'>Total Days Worked</span>
                    <span className='font-semibold'>
                      {new Set(workRecords.map((r: any) => r.date)).size} days
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value='leaves' className='space-y-4'>
            <Card>
              <CardHeader>
                <CardTitle>Leave Report</CardTitle>
                <CardDescription>
                  Summary of leave requests and approvals
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className='space-y-4'>
                  <div className='flex items-center justify-between'>
                    <span className='text-sm'>Total Leave Requests</span>
                    <span className='font-semibold'>{leaves.length}</span>
                  </div>
                  <div className='flex items-center justify-between'>
                    <span className='text-sm'>Approved</span>
                    <span className='font-semibold text-green-600'>{approvedLeaves}</span>
                  </div>
                  <div className='flex items-center justify-between'>
                    <span className='text-sm'>Pending</span>
                    <span className='font-semibold text-yellow-600'>{pendingLeaves}</span>
                  </div>
                  <div className='flex items-center justify-between'>
                    <span className='text-sm'>Denied</span>
                    <span className='font-semibold text-red-600'>
                      {leaves.filter((l: any) => l.status === 'Denied').length}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value='employees' className='space-y-4'>
            <Card>
              <CardHeader>
                <CardTitle>Employee Report</CardTitle>
                <CardDescription>
                  Employee statistics and distribution
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className='space-y-4'>
                  <div className='flex items-center justify-between'>
                    <span className='text-sm'>Total Employees</span>
                    <span className='font-semibold'>{totalEmployees}</span>
                  </div>
                  <div className='flex items-center justify-between'>
                    <span className='text-sm'>Active Employees</span>
                    <span className='font-semibold text-green-600'>{activeEmployees}</span>
                  </div>
                  <div className='flex items-center justify-between'>
                    <span className='text-sm'>Inactive Employees</span>
                    <span className='font-semibold text-gray-600'>
                      {totalEmployees - activeEmployees}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value='performance' className='space-y-4'>
            <Card>
              <CardHeader>
                <CardTitle>Performance Report</CardTitle>
                <CardDescription>
                  Employee performance metrics and insights
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className='space-y-4'>
                  <div className='rounded-lg border p-4'>
                    <p className='text-sm text-muted-foreground'>
                      Performance reports and analytics will be displayed here.
                      This section can be expanded with detailed metrics, KPIs, and
                      performance trends.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </Main>
    </>
  )
}

