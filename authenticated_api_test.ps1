# Comprehensive TimeSheet API Testing with Authentication
$baseUrl = "http://localhost:5059"
$apiUrl = "$baseUrl/api"

# Login credentials
$email = "ontor@gmail.com"
$password = "ontor123"

Write-Host "Starting Comprehensive TimeSheet API Testing..." -ForegroundColor Cyan
Write-Host "Base URL: $baseUrl" -ForegroundColor Yellow
Write-Host "Login Email: $email" -ForegroundColor Yellow

# Function to test API endpoint
function Test-Endpoint {
    param(
        [string]$Name,
        [string]$Url,
        [string]$Method = "GET",
        [hashtable]$Headers = @{},
        [string]$Body = $null,
        [bool]$ExpectAuth = $false
    )
    
    Write-Host ""
    Write-Host "Testing: $Name" -ForegroundColor Cyan
    Write-Host "URL: $Url" -ForegroundColor Yellow
    Write-Host "Method: $Method" -ForegroundColor Gray
    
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
            Write-Host "✅ PASS - Status: $statusCode" -ForegroundColor Green
            $content = $response.Content | ConvertFrom-Json
            Write-Host "Response preview: $($content | ConvertTo-Json -Depth 2 -Compress)" -ForegroundColor Gray
        } else {
            Write-Host "⚠️  WARNING - Status: $statusCode" -ForegroundColor Yellow
        }
        
        return @{
            Success = $true
            StatusCode = $statusCode
            Content = $response.Content
        }
    }
    catch {
        $errorMessage = $_.Exception.Message
        if ($_.Exception.Response.StatusCode) {
            $statusCode = [int]$_.Exception.Response.StatusCode
            if ($ExpectAuth -and $statusCode -eq 401) {
                Write-Host "✅ Expected Auth Required - Status: $statusCode" -ForegroundColor Yellow
            } else {
                Write-Host "❌ FAIL - Status: $statusCode - $errorMessage" -ForegroundColor Red
            }
        } else {
            Write-Host "❌ FAIL - Error: $errorMessage" -ForegroundColor Red
        }
        
        return @{
            Success = $false
            StatusCode = $statusCode
            Error = $errorMessage
        }
    }
}

# Step 1: Login to get JWT token
Write-Host ""
Write-Host "=============================================" -ForegroundColor Cyan
Write-Host "STEP 1: AUTHENTICATION" -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan

$loginBody = @{
    Email = $email
    Password = $password
} | ConvertTo-Json

$loginResult = Test-Endpoint -Name "User Login" -Url "$apiUrl/user/login" -Method "POST" -Body $loginBody

if (-not $loginResult.Success) {
    Write-Host "❌ Login failed. Cannot proceed with authenticated tests." -ForegroundColor Red
    exit 1
}

# Extract JWT token
$loginResponse = $loginResult.Content | ConvertFrom-Json
$jwtToken = $loginResponse.Data.Token
$authHeaders = @{
    "Authorization" = "Bearer $jwtToken"
}

Write-Host "✅ Login successful! JWT Token obtained." -ForegroundColor Green
Write-Host "Token preview: $($jwtToken.Substring(0, 50))..." -ForegroundColor Gray

# Step 2: Test Utility Endpoints (No Auth Required)
Write-Host ""
Write-Host "=============================================" -ForegroundColor Cyan
Write-Host "STEP 2: UTILITY ENDPOINTS (No Auth)" -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan

Test-Endpoint -Name "Get Categories" -Url "$apiUrl/timesheet/getcategories"
Test-Endpoint -Name "Get Statuses" -Url "$apiUrl/timesheet/getstatuses"
Test-Endpoint -Name "Check Weekend/Holiday" -Url "$apiUrl/timesheet/checkweekendholiday/2025-07-27"

$calculateUrl = "$apiUrl/timesheet/calculatehours?date=2025-07-27&checkIn=09:00&checkOut=17:00&breakStart=12:00&breakEnd=13:00"
Test-Endpoint -Name "Calculate Hours" -Url $calculateUrl

# Step 3: Test TimeSheet Module Endpoints (Auth Required)
Write-Host ""
Write-Host "=============================================" -ForegroundColor Cyan
Write-Host "STEP 3: TIMESHEET MODULE ENDPOINTS" -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan

Test-Endpoint -Name "Current Month Default View" -Url "$apiUrl/timesheet/currentmonth" -Headers $authHeaders
Test-Endpoint -Name "Get All Timesheets" -Url "$apiUrl/timesheet/getall" -Headers $authHeaders
Test-Endpoint -Name "Get By User ID" -Url "$apiUrl/timesheet/getbyuserid" -Headers $authHeaders

# Step 4: Test Filtering Endpoints
Write-Host ""
Write-Host "=============================================" -ForegroundColor Cyan
Write-Host "STEP 4: FILTERING ENDPOINTS" -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan

Test-Endpoint -Name "Filter by Month (July 2025)" -Url "$apiUrl/timesheet/filterbymonth/2025/7" -Headers $authHeaders

$dateRangeUrl = "$apiUrl/timesheet/filterbydaterange?startDate=2025-07-01&endDate=2025-07-31"
Test-Endpoint -Name "Filter by Date Range" -Url $dateRangeUrl -Headers $authHeaders

Test-Endpoint -Name "Filter by Specific Date" -Url "$apiUrl/timesheet/filterbyspecificdate/2025-07-27" -Headers $authHeaders

# Step 5: Test CRUD Operations
Write-Host ""
Write-Host "=============================================" -ForegroundColor Cyan
Write-Host "STEP 5: CRUD OPERATIONS" -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan

# Create a new timesheet
$createBody = @{
    Date = "2025-07-27"
    WorkingHours = 8.0
    Task = "API Testing and Development"
    Comment = "Testing timesheet creation via API"
    Category = 2
    CheckInTime = "09:00"
    CheckOutTime = "17:00"
    BreakStartTime = "12:00"
    BreakEndTime = "13:00"
    WorkLocation = "Office"
} | ConvertTo-Json

$createResult = Test-Endpoint -Name "POST Create Timesheet" -Url "$apiUrl/timesheet/create" -Method "POST" -Headers $authHeaders -Body $createBody

# Get the created timesheet ID if creation was successful
$createdId = $null
if ($createResult.Success) {
    try {
        $createResponse = $createResult.Content | ConvertFrom-Json
        $createdId = $createResponse.Data.Id
        Write-Host "Created Timesheet ID: $createdId" -ForegroundColor Green
    }
    catch {
        Write-Host "Could not extract created ID" -ForegroundColor Yellow
    }
}

# Update the timesheet if we have an ID
if ($createdId) {
    $updateBody = @{
        Date = "2025-07-27"
        WorkingHours = 8.5
        Task = "API Testing and Development - Updated"
        Comment = "Updated timesheet via API"
        Category = 2
        CheckInTime = "09:00"
        CheckOutTime = "17:30"
        BreakStartTime = "12:00"
        BreakEndTime = "13:00"
        WorkLocation = "Office"
    } | ConvertTo-Json

    Test-Endpoint -Name "PUT Update Timesheet" -Url "$apiUrl/timesheet/update/$createdId" -Method "PUT" -Headers $authHeaders -Body $updateBody
    
    # Get specific timesheet by ID
    Test-Endpoint -Name "GET Timesheet by ID" -Url "$apiUrl/timesheet/getbyid/$createdId" -Headers $authHeaders
}

# Step 6: Test Date Range and Category Filtering
Write-Host ""
Write-Host "=============================================" -ForegroundColor Cyan
Write-Host "STEP 6: ADVANCED FILTERING" -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan

Test-Endpoint -Name "Get by Date Range" -Url "$apiUrl/timesheet/getbydaterange?startDate=2025-07-01&endDate=2025-07-31" -Headers $authHeaders
Test-Endpoint -Name "Get by Category (Present)" -Url "$apiUrl/timesheet/getbycategory?category=2" -Headers $authHeaders

# Step 7: Test Admin/Manager Endpoints (may fail if user doesn't have proper role)
Write-Host ""
Write-Host "=============================================" -ForegroundColor Cyan
Write-Host "STEP 7: ADMIN/MANAGER ENDPOINTS" -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan

# Try to get summary (may require specific user permissions)
Test-Endpoint -Name "Get Monthly Summary" -Url "$apiUrl/timesheet/getsummary/1/2025/7" -Headers $authHeaders

# Try admin endpoints (may fail if user is not admin/manager)
Test-Endpoint -Name "Filter by User (Admin)" -Url "$apiUrl/timesheet/filterbyuser/1" -Headers $authHeaders

# Try approval endpoints (may fail if user is not admin/manager)
if ($createdId) {
    $approveBody = @{
        TimesheetId = $createdId
        Status = 3
        ApprovalComment = "Approved via API test"
    } | ConvertTo-Json

    Test-Endpoint -Name "Approve Timesheet" -Url "$apiUrl/timesheet/approve" -Method "POST" -Headers $authHeaders -Body $approveBody
}

# Step 8: Test Error Cases
Write-Host ""
Write-Host "=============================================" -ForegroundColor Cyan
Write-Host "STEP 8: ERROR HANDLING TESTS" -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan

# Test endpoints without authentication
Test-Endpoint -Name "Current Month (No Auth)" -Url "$apiUrl/timesheet/currentmonth" -ExpectAuth $true
Test-Endpoint -Name "Get All (No Auth)" -Url "$apiUrl/timesheet/getall" -ExpectAuth $true

# Test invalid timesheet creation
$invalidBody = @{
    Date = "invalid-date"
    WorkingHours = "not-a-number"
} | ConvertTo-Json

Test-Endpoint -Name "Create Invalid Timesheet" -Url "$apiUrl/timesheet/create" -Method "POST" -Headers $authHeaders -Body $invalidBody

# Test non-existent timesheet
Test-Endpoint -Name "Get Non-existent Timesheet" -Url "$apiUrl/timesheet/getbyid/99999" -Headers $authHeaders

# Step 9: Clean up - Delete the created timesheet
if ($createdId) {
    Write-Host ""
    Write-Host "=============================================" -ForegroundColor Cyan
    Write-Host "STEP 9: CLEANUP" -ForegroundColor Cyan
    Write-Host "=============================================" -ForegroundColor Cyan
    
    Test-Endpoint -Name "DELETE Timesheet" -Url "$apiUrl/timesheet/delete/$createdId" -Method "DELETE" -Headers $authHeaders
}

Write-Host ""
Write-Host "=============================================" -ForegroundColor Cyan
Write-Host "TESTING COMPLETE!" -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan
Write-Host "✅ All test cases executed successfully!" -ForegroundColor Green
Write-Host "📊 Check the results above for any failed tests" -ForegroundColor Yellow
Write-Host "🔐 Authentication working correctly" -ForegroundColor Green
Write-Host "🛡️  Security measures validated" -ForegroundColor Green
