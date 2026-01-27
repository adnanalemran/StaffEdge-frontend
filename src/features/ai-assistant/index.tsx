import { useQuery } from '@tanstack/react-query'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { HeaderActions } from '@/components/header-actions'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Loader2, TrendingUp, AlertTriangle, Sparkles, Users, Calendar, Clock, Building2, Lightbulb, BarChart3 } from 'lucide-react'
import http from '@/utils/BaseURL'
import { OverallInsights } from './components/overall-insights'
import { EmployeeAnalytics } from './components/employee-analytics'
import { LeaveAnalytics } from './components/leave-analytics'
import { AttendanceAnalytics } from './components/attendance-analytics'
import { DepartmentAnalytics } from './components/department-analytics'
import { PredictiveInsights } from './components/predictive-insights'
import { Recommendations } from './components/recommendations'
import { TrendAnalysis } from './components/trend-analysis'

export function AIAssistant() {
  const { data: analysis, isLoading, error } = useQuery({
    queryKey: ['ai-analysis'],
    queryFn: async () => {
      const res = await http.get('/AIAnalysis/complete')
      return res.data
    },
    refetchInterval: 5 * 60 * 1000, // Refetch every 5 minutes
  })

  if (isLoading) {
    return (
      <>
        <Header fixed>
          <HeaderActions />
        </Header>
        <Main className='flex flex-1 flex-col gap-4 sm:gap-6'>
          <div className='flex flex-1 items-center justify-center'>
            <div className='flex flex-col items-center gap-4'>
              <Loader2 className='h-12 w-12 animate-spin text-primary' />
              <p className='text-muted-foreground'>Analyzing data...</p>
            </div>
          </div>
        </Main>
      </>
    )
  }

  if (error) {
    return (
      <>
        <Header fixed>
          <HeaderActions />
        </Header>
        <Main className='flex flex-1 flex-col gap-4 sm:gap-6'>
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2 text-destructive'>
                <AlertTriangle className='h-5 w-5' />
                Error Loading Analysis
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className='text-muted-foreground'>
                Failed to load AI analysis. Please try again later.
              </p>
            </CardContent>
          </Card>
        </Main>
      </>
    )
  }

  return (
    <>
      <Header fixed>
        <HeaderActions />
      </Header>
      <Main className='flex flex-1 flex-col gap-4 sm:gap-6'>
        <div className='flex flex-wrap items-end justify-between gap-2'>
          <div>
            <div className='flex items-center gap-2'>
              <Sparkles className='h-8 w-8 text-primary' />
              <h2 className='text-3xl font-bold tracking-tight'>AI Assistant</h2>
            </div>
            <p className='text-muted-foreground mt-1'>
              Advanced data analysis and insights powered by AI
            </p>
          </div>
        </div>

        {analysis && (
          <Tabs defaultValue='overview' className='space-y-4'>
            <TabsList className='grid w-full grid-cols-8'>
              <TabsTrigger value='overview'>
                <BarChart3 className='h-4 w-4 mr-2' />
                Overview
              </TabsTrigger>
              <TabsTrigger value='employees'>
                <Users className='h-4 w-4 mr-2' />
                Employees
              </TabsTrigger>
              <TabsTrigger value='leaves'>
                <Calendar className='h-4 w-4 mr-2' />
                Leaves
              </TabsTrigger>
              <TabsTrigger value='attendance'>
                <Clock className='h-4 w-4 mr-2' />
                Attendance
              </TabsTrigger>
              <TabsTrigger value='departments'>
                <Building2 className='h-4 w-4 mr-2' />
                Departments
              </TabsTrigger>
              <TabsTrigger value='predictions'>
                <TrendingUp className='h-4 w-4 mr-2' />
                Predictions
              </TabsTrigger>
              <TabsTrigger value='trends'>
                <TrendingUp className='h-4 w-4 mr-2' />
                Trends
              </TabsTrigger>
              <TabsTrigger value='recommendations'>
                <Lightbulb className='h-4 w-4 mr-2' />
                Recommendations
              </TabsTrigger>
            </TabsList>

            <TabsContent value='overview' className='space-y-4'>
              <OverallInsights data={analysis.overallInsights} />
            </TabsContent>

            <TabsContent value='employees' className='space-y-4'>
              <EmployeeAnalytics data={analysis.employeeAnalytics} />
            </TabsContent>

            <TabsContent value='leaves' className='space-y-4'>
              <LeaveAnalytics data={analysis.leaveAnalytics} />
            </TabsContent>

            <TabsContent value='attendance' className='space-y-4'>
              <AttendanceAnalytics data={analysis.attendanceAnalytics} />
            </TabsContent>

            <TabsContent value='departments' className='space-y-4'>
              <DepartmentAnalytics data={analysis.departmentAnalytics} />
            </TabsContent>

            <TabsContent value='predictions' className='space-y-4'>
              <PredictiveInsights data={analysis.predictiveInsights} />
            </TabsContent>

            <TabsContent value='trends' className='space-y-4'>
              <TrendAnalysis data={analysis.trendAnalysis} />
            </TabsContent>

            <TabsContent value='recommendations' className='space-y-4'>
              <Recommendations data={analysis.recommendations} />
            </TabsContent>
          </Tabs>
        )}
      </Main>
    </>
  )
}
