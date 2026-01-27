import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

interface RecommendationsProps {
  data: any
}

export function Recommendations({ data }: RecommendationsProps) {
  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'high':
        return 'destructive'
      case 'medium':
        return 'default'
      default:
        return 'secondary'
    }
  }

  return (
    <div className='space-y-4'>
      {data?.recommendations && data.recommendations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>AI Recommendations</CardTitle>
            <CardDescription>Actionable insights to improve your organization</CardDescription>
          </CardHeader>
          <CardContent>
            <div className='space-y-4'>
              {data.recommendations.map((rec: any, index: number) => (
                <div
                  key={index}
                  className={cn(
                    'p-4 rounded-lg border',
                    rec.priority === 'high' && 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950'
                  )}
                >
                  <div className='flex items-start justify-between'>
                    <div className='flex-1'>
                      <div className='flex items-center gap-2 mb-2'>
                        <h4 className='font-semibold'>{rec.title}</h4>
                        <Badge variant={getPriorityColor(rec.priority)}>{rec.priority}</Badge>
                      </div>
                      <p className='text-sm text-muted-foreground'>{rec.description}</p>
                      {rec.impact && (
                        <div className='mt-2 text-xs text-muted-foreground'>
                          Impact: {rec.impact}
                        </div>
                      )}
                      <div className='mt-2 text-xs text-muted-foreground'>
                        Category: {rec.category}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {data?.actionItems && data.actionItems.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Action Items</CardTitle>
            <CardDescription>Specific tasks to address identified issues</CardDescription>
          </CardHeader>
          <CardContent>
            <div className='space-y-3'>
              {data.actionItems.map((item: any, index: number) => (
                <div key={index} className='flex items-start justify-between p-3 rounded-lg border'>
                  <div className='flex-1'>
                    <div className='font-medium'>{item.action}</div>
                    <div className='text-sm text-muted-foreground mt-1'>
                      Department: {item.department}
                    </div>
                    {item.dueDate && (
                      <div className='text-xs text-muted-foreground mt-1'>
                        Due: {new Date(item.dueDate).toLocaleDateString()}
                      </div>
                    )}
                  </div>
                  <Badge variant={getPriorityColor(item.priority)}>{item.priority}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
