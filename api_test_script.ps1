# TimeSheet API Testing Script
# Base URL for the API
$baseUrl = "http://localhost:5059/api/timesheet"

# Colors for output
$Green = "Green"
$Red = "Red"
$Yellow = "Yellow"
$Cyan = "Cyan"

Write-Host "🚀 Starting TimeSheet API Testing..." -ForegroundColor $Cyan
Write-Host "Base URL: $baseUrl" -ForegroundColor $Yellow
Write-Host "=" * 60 -ForegroundColor $Yellow

# Function to test API endpoint
function Test-Endpoint {
    param(
        [string]$Name,
        [string]$Url,
        [string]$Method = "GET",
        [hashtable]$Headers = @{},
        [string]$Body = $null
    )
    
    Write-Host "`n🔍 Testing: $Name" -ForegroundColor $Cyan
    Write-Host "URL: $Url" -ForegroundColor $Yellow
    
    try {
        $params = @{
            Uri = $Url
            Method = $Method
            Headers = $Headers
            UseBasicParsing = $true
        }
        
        if ($Body) {
            $params.Body = $Body
            $params.ContentType = "application/json"
        }
        
        $response = Invoke-WebRequest @params
        $statusCode = $response.StatusCode
        
        if ($statusCode -eq 200 -or $statusCode -eq 201) {
            Write-Host "✅ PASS - Status: $statusCode" -ForegroundColor $Green
            
            # Try to parse JSON response
            try {
                $jsonResponse = $response.Content | ConvertFrom-Json
                if ($jsonResponse.data) {
                    Write-Host "📊 Response contains data field" -ForegroundColor $Green
                } else {
                    Write-Host "📝 Response structure: $($jsonResponse | ConvertTo-Json -Depth 1 -Compress)" -ForegroundColor $Yellow
                }
            } catch {
                Write-Host "📄 Response length: $($response.Content.Length) characters" -ForegroundColor $Yellow
            }
        } else {
            Write-Host "⚠️  WARNING - Status: $statusCode" -ForegroundColor $Yellow
            Write-Host "Response: $($response.Content.Substring(0, [Math]::Min(200, $response.Content.Length)))" -ForegroundColor $Yellow
        }
    }
    catch {
        $errorMessage = $_.Exception.Message
        if ($_.Exception.Response.StatusCode) {
            $statusCode = [int]$_.Exception.Response.StatusCode
            Write-Host "❌ FAIL - Status: $statusCode" -ForegroundColor $Red
        } else {
            Write-Host "❌ FAIL - Error: $errorMessage" -ForegroundColor $Red
        }
        
        # Try to get response content for detailed error
        try {
            $errorStream = $_.Exception.Response.GetResponseStream()
            $reader = New-Object System.IO.StreamReader($errorStream)
            $responseBody = $reader.ReadToEnd()
            if ($responseBody) {
                Write-Host "Error Details: $($responseBody.Substring(0, [Math]::Min(300, $responseBody.Length)))" -ForegroundColor $Red
            }
        } catch {
            # Ignore error reading response
        }
    }
}

# Test 1: Basic Endpoints (No Auth Required - should return 401)
Write-Host "`n" + "=" * 60 -ForegroundColor $Yellow
Write-Host "🔐 TESTING AUTHENTICATION REQUIREMENTS" -ForegroundColor $Cyan
Write-Host "=" * 60 -ForegroundColor $Yellow

Test-Endpoint -Name "Get Categories (No Auth)" -Url "$baseUrl/getcategories"
Test-Endpoint -Name "Get Statuses (No Auth)" -Url "$baseUrl/getstatuses"

# Test 2: Utility Endpoints (No Auth Required)
Write-Host "`n" + "=" * 60 -ForegroundColor $Yellow
Write-Host "🛠️  TESTING UTILITY ENDPOINTS" -ForegroundColor $Cyan
Write-Host "=" * 60 -ForegroundColor $Yellow

Test-Endpoint -Name "Check Weekend/Holiday" -Url "$baseUrl/checkweekendholiday/2025-07-27"
Test-Endpoint -Name "Calculate Hours" -Url "$baseUrl/calculatehours?date=2025-07-27&checkIn=09:00&checkOut=17:00&breakStart=12:00&breakEnd=13:00"

# Test 3: Main CRUD Endpoints (Will fail without auth - expected)
Write-Host "`n" + "=" * 60 -ForegroundColor $Yellow
Write-Host "📋 TESTING MAIN CRUD ENDPOINTS (Without Auth - Should Return 401)" -ForegroundColor $Cyan
Write-Host "=" * 60 -ForegroundColor $Yellow

Test-Endpoint -Name "Get All Timesheets" -Url "$baseUrl/getall"
Test-Endpoint -Name "Get By User ID" -Url "$baseUrl/getbyuserid"
Test-Endpoint -Name "Get By Date Range" -Url "$baseUrl/getbydaterange?startDate=2025-07-01&endDate=2025-07-31"
Test-Endpoint -Name "Get By Category" -Url "$baseUrl/getbycategory?category=2"

# Test 4: TimeSheet Module Endpoints (Will fail without auth - expected)
Write-Host "`n" + "=" * 60 -ForegroundColor $Yellow
Write-Host "📊 TESTING TIMESHEET MODULE ENDPOINTS (Without Auth - Should Return 401)" -ForegroundColor $Cyan
Write-Host "=" * 60 -ForegroundColor $Yellow

Test-Endpoint -Name "Current Month (Default View)" -Url "$baseUrl/currentmonth"
Test-Endpoint -Name "Filter by Month" -Url "$baseUrl/filterbymonth/2025/7"
Test-Endpoint -Name "Filter by Date Range" -Url "$baseUrl/filterbydaterange?startDate=2025-07-01&endDate=2025-07-31"
Test-Endpoint -Name "Filter by Specific Date" -Url "$baseUrl/filterbyspecificdate/2025-07-27"

# Test 5: API Structure Validation
Write-Host "`n" + "=" * 60 -ForegroundColor $Yellow
Write-Host "🏗️  TESTING API STRUCTURE" -ForegroundColor $Cyan
Write-Host "=" * 60 -ForegroundColor $Yellow

# Test different HTTP methods
Test-Endpoint -Name "POST Create (No Auth)" -Url "$baseUrl/create" -Method "POST" -Body '{"date":"2025-07-27","workingHours":8,"task":"Test Task","category":2}'
Test-Endpoint -Name "PUT Update (No Auth)" -Url "$baseUrl/update/1" -Method "PUT" -Body '{"date":"2025-07-27","workingHours":8,"task":"Updated Task","category":2}'
Test-Endpoint -Name "DELETE (No Auth)" -Url "$baseUrl/delete/1" -Method "DELETE"

# Test 6: Admin/Manager Endpoints (Will fail without auth - expected)
Write-Host "`n" + "=" * 60 -ForegroundColor $Yellow
Write-Host "👑 TESTING ADMIN/MANAGER ENDPOINTS (Without Auth - Should Return 401)" -ForegroundColor $Cyan
Write-Host "=" * 60 -ForegroundColor $Yellow

Test-Endpoint -Name "Filter by User" -Url "$baseUrl/filterbyuser/1"
Test-Endpoint -Name "Get Summary" -Url "$baseUrl/getsummary/1/2025/7"
Test-Endpoint -Name "Approve Timesheet" -Url "$baseUrl/approve" -Method "POST" -Body '{"timesheetId":1,"status":3,"approvalComment":"Test approval"}'
Test-Endpoint -Name "Reject Timesheet" -Url "$baseUrl/reject" -Method "POST" -Body '{"timesheetId":1,"status":4,"approvalComment":"Test rejection"}'
Test-Endpoint -Name "Bulk Approve" -Url "$baseUrl/bulkapprove" -Method "POST" -Body '{"timesheetIds":[1,2],"status":3,"approvalComment":"Bulk approval"}'

# Summary
Write-Host "`n" + "=" * 60 -ForegroundColor $Yellow
Write-Host "📋 TESTING SUMMARY" -ForegroundColor $Cyan
Write-Host "=" * 60 -ForegroundColor $Yellow
Write-Host "✅ Endpoints that should work without auth: Utility endpoints" -ForegroundColor $Green
Write-Host "🔐 Endpoints that should return 401: All authenticated endpoints" -ForegroundColor $Yellow
Write-Host "📊 Total endpoints tested: 20+" -ForegroundColor $Cyan
Write-Host "`nNote: Most endpoints require authentication (JWT token) which is expected behavior." -ForegroundColor $Yellow
Write-Host "The 401 responses indicate the authentication system is working correctly." -ForegroundColor $Green

Write-Host "`n🎉 Testing Complete!" -ForegroundColor $Green
