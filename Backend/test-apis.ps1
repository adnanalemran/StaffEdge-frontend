# API Testing Script for Timesheet Backend
$baseUrl = "http://localhost:5059"
$token = ""

Write-Host "=== Testing Timesheet Backend APIs ===" -ForegroundColor Green

# Test 1: Register first user
Write-Host "`n1. Testing User Registration (User 1)..." -ForegroundColor Yellow
try {
    $user1 = Invoke-RestMethod -Uri "$baseUrl/api/user/register" -Method POST -ContentType "application/json" -Body '{"email":"test@example.com","password":"password123","name":"Test User","photoURL":"https://example.com/photo.jpg","gender":"Male"}'
    Write-Host "✓ User 1 registered successfully. ID: $($user1.data.id)" -ForegroundColor Green
} catch {
    Write-Host "✗ User 1 registration failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 2: Register second user
Write-Host "`n2. Testing User Registration (User 2)..." -ForegroundColor Yellow
try {
    $user2 = Invoke-RestMethod -Uri "$baseUrl/api/user/register" -Method POST -ContentType "application/json" -Body '{"email":"admin@example.com","password":"admin123","name":"Admin User","photoURL":"https://example.com/admin.jpg","gender":"Female"}'
    Write-Host "✓ User 2 registered successfully. ID: $($user2.data.id)" -ForegroundColor Green
} catch {
    Write-Host "✗ User 2 registration failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 3: Login with first user
Write-Host "`n3. Testing User Login..." -ForegroundColor Yellow
try {
    $login = Invoke-RestMethod -Uri "$baseUrl/api/user/login" -Method POST -ContentType "application/json" -Body '{"email":"test@example.com","password":"password123"}'
    $token = $login.data.token
    Write-Host "✓ Login successful. Token received." -ForegroundColor Green
} catch {
    Write-Host "✗ Login failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 4: Get all users (requires JWT)
Write-Host "`n4. Testing Get All Users (JWT required)..." -ForegroundColor Yellow
try {
    $headers = @{ Authorization = "Bearer $token" }
    $users = Invoke-RestMethod -Uri "$baseUrl/api/user/getall" -Method GET -Headers $headers
    Write-Host "✓ Get all users successful. Found $($users.data.Count) users." -ForegroundColor Green
} catch {
    Write-Host "✗ Get all users failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 5: Get user by ID
Write-Host "`n5. Testing Get User by ID..." -ForegroundColor Yellow
try {
    $user = Invoke-RestMethod -Uri "$baseUrl/api/user/getbyid/1" -Method GET -Headers $headers
    Write-Host "✓ Get user by ID successful. User: $($user.data.name)" -ForegroundColor Green
} catch {
    Write-Host "✗ Get user by ID failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 6: Create timesheet entry
Write-Host "`n6. Testing Create Timesheet..." -ForegroundColor Yellow
try {
    $timesheet = Invoke-RestMethod -Uri "$baseUrl/api/timesheet/create" -Method POST -ContentType "application/json" -Headers $headers -Body '{"date":"2024-01-15","workingHours":8.5,"task":"Development work on API","comment":"Completed user authentication system","category":2,"userId":1}'
    Write-Host "✓ Timesheet created successfully. ID: $($timesheet.data.id)" -ForegroundColor Green
} catch {
    Write-Host "✗ Create timesheet failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 7: Get all timesheets
Write-Host "`n7. Testing Get All Timesheets..." -ForegroundColor Yellow
try {
    $timesheets = Invoke-RestMethod -Uri "$baseUrl/api/timesheet/getall" -Method GET -Headers $headers
    Write-Host "✓ Get all timesheets successful. Found $($timesheets.data.Count) timesheets." -ForegroundColor Green
} catch {
    Write-Host "✗ Get all timesheets failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 8: Get timesheet by ID
Write-Host "`n8. Testing Get Timesheet by ID..." -ForegroundColor Yellow
try {
    $timesheet = Invoke-RestMethod -Uri "$baseUrl/api/timesheet/getbyid/1" -Method GET -Headers $headers
    Write-Host "✓ Get timesheet by ID successful. Task: $($timesheet.data.task)" -ForegroundColor Green
} catch {
    Write-Host "✗ Get timesheet by ID failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 9: Get timesheets by user ID
Write-Host "`n9. Testing Get Timesheets by User ID..." -ForegroundColor Yellow
try {
    $userTimesheets = Invoke-RestMethod -Uri "$baseUrl/api/timesheet/getbyuserid/1" -Method GET -Headers $headers
    Write-Host "✓ Get timesheets by user ID successful. Found $($userTimesheets.data.Count) timesheets." -ForegroundColor Green
} catch {
    Write-Host "✗ Get timesheets by user ID failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 10: Get categories
Write-Host "`n10. Testing Get Categories..." -ForegroundColor Yellow
try {
    $categories = Invoke-RestMethod -Uri "$baseUrl/api/timesheet/getcategories" -Method GET -Headers $headers
    Write-Host "✓ Get categories successful. Found $($categories.data.Count) categories." -ForegroundColor Green
} catch {
    Write-Host "✗ Get categories failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 11: Update timesheet
Write-Host "`n11. Testing Update Timesheet..." -ForegroundColor Yellow
try {
    $updateTimesheet = Invoke-RestMethod -Uri "$baseUrl/api/timesheet/update/1" -Method PUT -ContentType "application/json" -Headers $headers -Body '{"id":1,"date":"2024-01-15","workingHours":9.0,"task":"Development work on API - Updated","comment":"Completed user authentication system and added JWT","category":2,"userId":1}'
    Write-Host "✓ Update timesheet successful." -ForegroundColor Green
} catch {
    Write-Host "✗ Update timesheet failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 12: Update user
Write-Host "`n12. Testing Update User..." -ForegroundColor Yellow
try {
    $updateUser = Invoke-RestMethod -Uri "$baseUrl/api/user/update/1" -Method PUT -ContentType "application/json" -Headers $headers -Body '{"email":"test@example.com","password":"newpassword123","name":"Updated Test User","photoURL":"https://example.com/updated-photo.jpg","gender":"Male"}'
    Write-Host "✓ Update user successful." -ForegroundColor Green
} catch {
    Write-Host "✗ Update user failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 13: Test invalid login
Write-Host "`n13. Testing Invalid Login..." -ForegroundColor Yellow
try {
    $invalidLogin = Invoke-RestMethod -Uri "$baseUrl/api/user/login" -Method POST -ContentType "application/json" -Body '{"email":"wrong@example.com","password":"wrongpassword"}'
    Write-Host "✗ Invalid login should have failed but succeeded." -ForegroundColor Red
} catch {
    Write-Host "✓ Invalid login correctly rejected." -ForegroundColor Green
}

# Test 14: Test duplicate email registration
Write-Host "`n14. Testing Duplicate Email Registration..." -ForegroundColor Yellow
try {
    $duplicateUser = Invoke-RestMethod -Uri "$baseUrl/api/user/register" -Method POST -ContentType "application/json" -Body '{"email":"test@example.com","password":"password123","name":"Duplicate User"}'
    Write-Host "✗ Duplicate email should have failed but succeeded." -ForegroundColor Red
} catch {
    Write-Host "✓ Duplicate email correctly rejected." -ForegroundColor Green
}

Write-Host "`n=== API Testing Complete ===" -ForegroundColor Green 