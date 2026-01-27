import { Code, Copy, Check, Key, Globe, FileJson, Send, AlertCircle, CheckCircle2 } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { HeaderActions } from '@/components/header-actions'
import { useAuthStore } from '@/stores/auth-store'
import { toast } from 'sonner'

export function APIIntegration() {
  const { auth } = useAuthStore()
  const [copied, setCopied] = useState<string | null>(null)

  const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'https://your-domain.com'
  const apiBaseUrl = `${baseUrl}/api/WorkSheet`
  const token = auth.accessToken || 'YOUR_JWT_TOKEN_HERE'

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopied(id)
    toast.success('Copied to clipboard!')
    setTimeout(() => setCopied(null), 2000)
  }

  const curlExample = `curl -X POST "${apiBaseUrl}/bulk" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${token}" \\
  -d '{
    "records": [
      {
        "employeeId": 1,
        "date": "2026-01-28T00:00:00Z",
        "task": "Project Development",
        "workingHours": 8.0,
        "workLocation": "office"
      },
      {
        "employeeId": 2,
        "date": "2026-01-28T00:00:00Z",
        "task": "Code Review",
        "workingHours": 6.5,
        "workLocation": "remote"
      }
    ]
  }'`

  const javascriptExample = `// Using fetch API
const response = await fetch('${apiBaseUrl}/bulk', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer ${token}'
  },
  body: JSON.stringify({
    records: [
      {
        employeeId: 1,
        date: '2026-01-28T00:00:00Z',
        task: 'Project Development',
        workingHours: 8.0,
        workLocation: 'office'
      },
      {
        employeeId: 2,
        date: '2026-01-28T00:00:00Z',
        task: 'Code Review',
        workingHours: 6.5,
        workLocation: 'remote'
      }
    ]
  })
})

const result = await response.json()
console.log(result)`

  const pythonExample = `import requests

url = "${apiBaseUrl}/bulk"
headers = {
    "Content-Type": "application/json",
    "Authorization": f"Bearer {token}"
}

data = {
    "records": [
        {
            "employeeId": 1,
            "date": "2026-01-28T00:00:00Z",
            "task": "Project Development",
            "workingHours": 8.0,
            "workLocation": "office"
        },
        {
            "employeeId": 2,
            "date": "2026-01-28T00:00:00Z",
            "task": "Code Review",
            "workingHours": 6.5,
            "workLocation": "remote"
        }
    ]
}

response = requests.post(url, json=data, headers=headers)
print(response.json())`

  const csharpExample = `using System.Net.Http;
using System.Text;
using System.Text.Json;

var client = new HttpClient();
client.DefaultRequestHeaders.Add("Authorization", $"Bearer {token}");

var data = new
{
    records = new[]
    {
        new
        {
            employeeId = 1,
            date = "2026-01-28T00:00:00Z",
            task = "Project Development",
            workingHours = 8.0m,
            workLocation = "office"
        },
        new
        {
            employeeId = 2,
            date = "2026-01-28T00:00:00Z",
            task = "Code Review",
            workingHours = 6.5m,
            workLocation = "remote"
        }
    }
};

var json = JsonSerializer.Serialize(data);
var content = new StringContent(json, Encoding.UTF8, "application/json");
var response = await client.PostAsync("${apiBaseUrl}/bulk", content);
var result = await response.Content.ReadAsStringAsync();
Console.WriteLine(result);`

  const responseExample = `{
  "message": "Bulk import completed. 2 records created, 0 errors.",
  "data": {
    "totalRows": 2,
    "successCount": 2,
    "errorCount": 0,
    "errors": [],
    "importedRecords": [
      {
        "id": 1,
        "employeeId": 1,
        "employeeName": "John Doe",
        "date": "2026-01-28T00:00:00Z",
        "task": "Project Development",
        "workingHours": 8.0,
        "workLocation": "office",
        "createdAt": "2026-01-28T10:00:00Z"
      },
      {
        "id": 2,
        "employeeId": 2,
        "employeeName": "Jane Smith",
        "date": "2026-01-28T00:00:00Z",
        "task": "Code Review",
        "workingHours": 6.5,
        "workLocation": "remote",
        "createdAt": "2026-01-28T10:00:00Z"
      }
    ]
  }
}`

  const CodeBlock = ({ code, language, id }: { code: string; language: string; id: string }) => (
    <div className='relative'>
      <div className='absolute top-2 right-2'>
        <Button
          variant='ghost'
          size='sm'
          onClick={() => copyToClipboard(code, id)}
          className='h-8 w-8 p-0'
        >
          {copied === id ? (
            <Check className='h-4 w-4 text-green-600' />
          ) : (
            <Copy className='h-4 w-4' />
          )}
        </Button>
      </div>
      <pre className='bg-muted p-4 rounded-md overflow-x-auto text-sm'>
        <code>{code}</code>
      </pre>
    </div>
  )

  return (
    <>
      <Header>
        <HeaderActions />
      </Header>
      <Main className='flex flex-1 flex-col gap-4 sm:gap-6'>
        <div>
          <h1 className='text-3xl font-bold tracking-tight'>API Integration Guide</h1>
          <p className='text-muted-foreground mt-1'>
            Integrate third-party systems with StaffEdge WorkSheet API
          </p>
        </div>

        {/* Overview */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <Globe className='h-5 w-5' />
              API Overview
            </CardTitle>
            <CardDescription>
              Send work sheet data from external systems to StaffEdge
            </CardDescription>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div>
              <h3 className='font-semibold mb-2'>Base URL</h3>
              <div className='flex items-center gap-2'>
                <code className='bg-muted px-3 py-1 rounded text-sm flex-1'>{apiBaseUrl}</code>
                <Button
                  variant='outline'
                  size='sm'
                  onClick={() => copyToClipboard(apiBaseUrl, 'baseUrl')}
                >
                  {copied === 'baseUrl' ? <Check className='h-4 w-4' /> : <Copy className='h-4 w-4' />}
                </Button>
              </div>
            </div>

            <div>
              <h3 className='font-semibold mb-2'>Authentication</h3>
              <p className='text-sm text-muted-foreground mb-2'>
                All API requests require JWT authentication. Include the token in the Authorization header:
              </p>
              <div className='bg-muted p-3 rounded-md'>
                <code className='text-sm'>Authorization: Bearer YOUR_JWT_TOKEN</code>
              </div>
            </div>

            <Alert>
              <Key className='h-4 w-4' />
              <AlertTitle>Get Your API Token</AlertTitle>
              <AlertDescription>
                Log in to StaffEdge and use your JWT token from the authentication response. 
                The token is valid for the session duration.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>

        {/* Endpoints */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <Send className='h-5 w-5' />
              API Endpoints
            </CardTitle>
            <CardDescription>
              Available endpoints for work sheet data integration
            </CardDescription>
          </CardHeader>
          <CardContent className='space-y-6'>
            {/* Bulk Create Endpoint */}
            <div className='space-y-3'>
              <div className='flex items-center gap-2'>
                <Badge variant='default' className='font-mono'>POST</Badge>
                <code className='text-sm font-mono'>{apiBaseUrl}/bulk</code>
              </div>
              <p className='text-sm text-muted-foreground'>
                Create multiple work sheet records in a single request. Ideal for batch imports from third-party systems.
              </p>

              <div>
                <h4 className='font-semibold text-sm mb-2'>Request Body</h4>
                <CodeBlock
                  code={JSON.stringify({
                    records: [
                      {
                        employeeId: 1,
                        date: '2026-01-28T00:00:00Z',
                        task: 'Project Development',
                        workingHours: 8.0,
                        workLocation: 'office'
                      }
                    ]
                  }, null, 2)}
                  language='json'
                  id='requestBody'
                />
              </div>

              <div>
                <h4 className='font-semibold text-sm mb-2'>Response</h4>
                <CodeBlock code={responseExample} language='json' id='responseExample' />
              </div>

              <div>
                <h4 className='font-semibold text-sm mb-2'>Field Descriptions</h4>
                <div className='space-y-2 text-sm'>
                  <div className='flex gap-2'>
                    <code className='bg-muted px-2 py-1 rounded'>employeeId</code>
                    <span className='text-muted-foreground'>Required. Integer. Employee ID (must exist in system)</span>
                  </div>
                  <div className='flex gap-2'>
                    <code className='bg-muted px-2 py-1 rounded'>date</code>
                    <span className='text-muted-foreground'>Required. ISO 8601 date string (e.g., "2026-01-28T00:00:00Z")</span>
                  </div>
                  <div className='flex gap-2'>
                    <code className='bg-muted px-2 py-1 rounded'>task</code>
                    <span className='text-muted-foreground'>Required. String. Description of work task (max 500 chars)</span>
                  </div>
                  <div className='flex gap-2'>
                    <code className='bg-muted px-2 py-1 rounded'>workingHours</code>
                    <span className='text-muted-foreground'>Required. Decimal. Number of hours worked (e.g., 8.0, 6.5)</span>
                  </div>
                  <div className='flex gap-2'>
                    <code className='bg-muted px-2 py-1 rounded'>workLocation</code>
                    <span className='text-muted-foreground'>Optional. String. "office" or "remote" (defaults to "office")</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Single Create Endpoint */}
            <div className='space-y-3 pt-4 border-t'>
              <div className='flex items-center gap-2'>
                <Badge variant='default' className='font-mono'>POST</Badge>
                <code className='text-sm font-mono'>{apiBaseUrl}</code>
              </div>
              <p className='text-sm text-muted-foreground'>
                Create a single work sheet record.
              </p>

              <div>
                <h4 className='font-semibold text-sm mb-2'>Request Body</h4>
                <CodeBlock
                  code={JSON.stringify({
                    employeeId: 1,
                    date: '2026-01-28T00:00:00Z',
                    task: 'Project Development',
                    workingHours: 8.0,
                    workLocation: 'office'
                  }, null, 2)}
                  language='json'
                  id='singleRequest'
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Code Examples */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <FileJson className='h-5 w-5' />
              Code Examples
            </CardTitle>
            <CardDescription>
              Example implementations in various programming languages
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue='curl' className='w-full'>
              <TabsList className='grid w-full grid-cols-4'>
                <TabsTrigger value='curl'>cURL</TabsTrigger>
                <TabsTrigger value='javascript'>JavaScript</TabsTrigger>
                <TabsTrigger value='python'>Python</TabsTrigger>
                <TabsTrigger value='csharp'>C#</TabsTrigger>
              </TabsList>
              <TabsContent value='curl' className='space-y-2'>
                <CodeBlock code={curlExample} language='bash' id='curl' />
              </TabsContent>
              <TabsContent value='javascript' className='space-y-2'>
                <CodeBlock code={javascriptExample} language='javascript' id='javascript' />
              </TabsContent>
              <TabsContent value='python' className='space-y-2'>
                <CodeBlock code={pythonExample} language='python' id='python' />
              </TabsContent>
              <TabsContent value='csharp' className='space-y-2'>
                <CodeBlock code={csharpExample} language='csharp' id='csharp' />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Error Handling */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <AlertCircle className='h-5 w-5' />
              Error Handling
            </CardTitle>
            <CardDescription>
              Understanding API responses and error codes
            </CardDescription>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div>
              <h3 className='font-semibold mb-2'>Success Response (200 OK)</h3>
              <CodeBlock
                code={JSON.stringify({
                  message: 'Bulk import completed. 2 records created, 0 errors.',
                  data: {
                    totalRows: 2,
                    successCount: 2,
                    errorCount: 0,
                    errors: [],
                    importedRecords: []
                  }
                }, null, 2)}
                language='json'
                id='successResponse'
              />
            </div>

            <div>
              <h3 className='font-semibold mb-2'>Error Response (400 Bad Request)</h3>
              <CodeBlock
                code={JSON.stringify({
                  message: 'Bulk import completed. 1 records created, 1 errors.',
                  data: {
                    totalRows: 2,
                    successCount: 1,
                    errorCount: 1,
                    errors: [
                      'Employee ID 999 not found.'
                    ],
                    importedRecords: []
                  }
                }, null, 2)}
                language='json'
                id='errorResponse'
              />
            </div>

            <div>
              <h3 className='font-semibold mb-2'>Common Error Scenarios</h3>
              <div className='space-y-2 text-sm'>
                <div className='flex items-start gap-2'>
                  <AlertCircle className='h-4 w-4 text-red-600 mt-0.5' />
                  <div>
                    <strong>401 Unauthorized:</strong> Invalid or missing JWT token
                  </div>
                </div>
                <div className='flex items-start gap-2'>
                  <AlertCircle className='h-4 w-4 text-red-600 mt-0.5' />
                  <div>
                    <strong>400 Bad Request:</strong> Invalid request body or validation errors
                  </div>
                </div>
                <div className='flex items-start gap-2'>
                  <AlertCircle className='h-4 w-4 text-red-600 mt-0.5' />
                  <div>
                    <strong>Employee Not Found:</strong> Employee ID doesn't exist in the system
                  </div>
                </div>
                <div className='flex items-start gap-2'>
                  <AlertCircle className='h-4 w-4 text-red-600 mt-0.5' />
                  <div>
                    <strong>Duplicate Record:</strong> Record with same EmployeeId, Date, and Task already exists
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Best Practices */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <CheckCircle2 className='h-5 w-5' />
              Best Practices
            </CardTitle>
            <CardDescription>
              Recommendations for integrating with the API
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className='space-y-2 text-sm list-disc list-inside'>
              <li>Always validate employee IDs exist before sending data</li>
              <li>Use bulk endpoint for multiple records to reduce API calls</li>
              <li>Handle partial success scenarios (some records succeed, others fail)</li>
              <li>Implement retry logic for transient errors</li>
              <li>Check for duplicate records before sending to avoid errors</li>
              <li>Use ISO 8601 format for dates (YYYY-MM-DDTHH:mm:ssZ)</li>
              <li>Keep working hours as decimal values (e.g., 8.5 for 8 hours 30 minutes)</li>
              <li>Monitor API response for error messages and handle them appropriately</li>
              <li>Store your JWT token securely and refresh when expired</li>
              <li>Test with a small batch first before sending large volumes</li>
            </ul>
          </CardContent>
        </Card>

        {/* Rate Limiting */}
        <Card>
          <CardHeader>
            <CardTitle>Rate Limiting & Limits</CardTitle>
            <CardDescription>
              API usage guidelines and constraints
            </CardDescription>
          </CardHeader>
          <CardContent className='space-y-2 text-sm'>
            <div className='flex items-center gap-2'>
              <Badge variant='outline'>Max Records</Badge>
              <span>Up to 1000 records per bulk request</span>
            </div>
            <div className='flex items-center gap-2'>
              <Badge variant='outline'>Request Size</Badge>
              <span>Maximum 10MB per request</span>
            </div>
            <div className='flex items-center gap-2'>
              <Badge variant='outline'>Rate Limit</Badge>
              <span>100 requests per minute per user</span>
            </div>
            <Alert>
              <AlertCircle className='h-4 w-4' />
              <AlertDescription>
                For larger imports, consider splitting into multiple batches or using the file import feature.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </Main>
    </>
  )
}
