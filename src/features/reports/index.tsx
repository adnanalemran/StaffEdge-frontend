import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useQuery } from '@tanstack/react-query'
import http from '@/utils/BaseURL'
import { 
  FileText, 
  Users, 
  Calendar, 
  Clock, 
  TrendingUp,
  Download
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { format } from 'date-fns'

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
  const totalEmployees = users.length
  const activeEmployees = users.filter((u: any) => u.isActive).length
  const pendingLeaves = leaves.filter((l: any) => l.status === 'Pending').length
  const approvedLeaves = leaves.filter((l: any) => l.status === 'Approved').length
  const totalWorkHours = workRecords.reduce((sum: number, record: any) => {
    return sum + (record.hours || 0)
  }, 0)

  return (
    <>
      <Header fixed>
        <Search />
        <div className='ms-auto flex items-center space-x-4'>
          <ThemeSwitch />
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
          <Button variant='outline'>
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

