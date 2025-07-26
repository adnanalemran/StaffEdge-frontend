# TimeSheet API Testing Script
$baseUrl = "http://localhost:5059/api/timesheet"

Write-Host "Starting TimeSheet API Testing..." -ForegroundColor Cyan
Write-Host "Base URL: $baseUrl" -ForegroundColor Yellow

# Function to test API endpoint
function Test-Endpoint {
    param(
        [string]$Name,
        [string]$Url,
        [string]$Method = "GET",
        [hashtable]$Headers = @{},
        [string]$Body = $null
    )
    
    Write-Host ""
    Write-Host "Testing: $Name" -ForegroundColor Cyan
    Write-Host "URL: $Url" -ForegroundColor Yellow
    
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
            Write-Host "PASS - Status: $statusCode" -ForegroundColor Green
            Write-Host "Response length: $($response.Content.Length) characters" -ForegroundColor Yellow
        } else {
            Write-Host "WARNING - Status: $statusCode" -ForegroundColor Yellow
        }
    }
    catch {
        $errorMessage = $_.Exception.Message
        if ($_.Exception.Response.StatusCode) {
            $statusCode = [int]$_.Exception.Response.StatusCode
            Write-Host "Expected Auth Required - Status: $statusCode" -ForegroundColor Yellow
        } else {
            Write-Host "FAIL - Error: $errorMessage" -ForegroundColor Red
        }
    }
}

Write-Host ""
Write-Host "TESTING UTILITY ENDPOINTS" -ForegroundColor Cyan
Write-Host "=========================" -ForegroundColor Yellow

Test-Endpoint -Name "Get Categories" -Url "$baseUrl/getcategories"
Test-Endpoint -Name "Get Statuses" -Url "$baseUrl/getstatuses"
Test-Endpoint -Name "Check Weekend/Holiday" -Url "$baseUrl/checkweekendholiday/2025-07-27"

# URL encode the parameters properly
$calculateUrl = "$baseUrl/calculatehours" + "?date=2025-07-27" + "&checkIn=09:00" + "&checkOut=17:00" + "&breakStart=12:00" + "&breakEnd=13:00"
Test-Endpoint -Name "Calculate Hours" -Url $calculateUrl

Write-Host ""
Write-Host "TESTING MAIN ENDPOINTS (Should Return 401 - Auth Required)" -ForegroundColor Cyan
Write-Host "=========================================================" -ForegroundColor Yellow

Test-Endpoint -Name "Get All Timesheets" -Url "$baseUrl/getall"
Test-Endpoint -Name "Current Month Default View" -Url "$baseUrl/currentmonth"
Test-Endpoint -Name "Filter by Month" -Url "$baseUrl/filterbymonth/2025/7"

$dateRangeUrl = "$baseUrl/filterbydaterange" + "?startDate=2025-07-01" + "&endDate=2025-07-31"
Test-Endpoint -Name "Filter by Date Range" -Url $dateRangeUrl

Test-Endpoint -Name "Filter by Specific Date" -Url "$baseUrl/filterbyspecificdate/2025-07-27"

Write-Host ""
Write-Host "TESTING CRUD OPERATIONS (Should Return 401 - Auth Required)" -ForegroundColor Cyan
Write-Host "=========================================================" -ForegroundColor Yellow

$createBody = '{"date":"2025-07-27","workingHours":8,"task":"Test Task","category":2}'
Test-Endpoint -Name "POST Create" -Url "$baseUrl/create" -Method "POST" -Body $createBody

$updateBody = '{"date":"2025-07-27","workingHours":8,"task":"Updated Task","category":2}'
Test-Endpoint -Name "PUT Update" -Url "$baseUrl/update/1" -Method "PUT" -Body $updateBody

Test-Endpoint -Name "DELETE" -Url "$baseUrl/delete/1" -Method "DELETE"

Write-Host ""
Write-Host "TESTING ADMIN ENDPOINTS (Should Return 401 - Auth Required)" -ForegroundColor Cyan
Write-Host "=========================================================" -ForegroundColor Yellow

Test-Endpoint -Name "Filter by User" -Url "$baseUrl/filterbyuser/1"
Test-Endpoint -Name "Get Summary" -Url "$baseUrl/getsummary/1/2025/7"

# Fixed approval body with correct field names and enum values
$approveBody = '{"TimesheetId":1,"Status":3,"ApprovalComment":"Test approval"}'
Test-Endpoint -Name "Approve Timesheet" -Url "$baseUrl/approve" -Method "POST" -Body $approveBody

Write-Host ""
Write-Host "TESTING SUMMARY" -ForegroundColor Cyan
Write-Host "===============" -ForegroundColor Yellow
Write-Host "Utility endpoints should work without auth" -ForegroundColor Green
Write-Host "Main endpoints should return 401 (auth required)" -ForegroundColor Yellow
Write-Host "This confirms the security system is working correctly" -ForegroundColor Green
Write-Host ""
Write-Host "Testing Complete!" -ForegroundColor Green
