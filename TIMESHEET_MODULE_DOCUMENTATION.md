# 📊 TimeSheet Module - Complete Documentation

## 🎯 Overview
The TimeSheet Module provides comprehensive timesheet management with advanced filtering capabilities, weekend/holiday detection, approval workflows, and detailed reporting.

**Default View:** Current Month's timesheet for the logged-in user
**API Base URL:** `http://localhost:5059/api/timesheet`

---

## 🚀 Main Features

### ✅ **Default View - Current Month**
- **Endpoint:** `GET /api/timesheet/currentmonth`
- **Description:** Shows current month's timesheets (default view)
- **Security:** Authenticated users see their own data, Admins see all users

### 🔍 **Filter Options**

#### 1. **Filter by User**
- **Endpoint:** `GET /api/timesheet/filterbyuser/{userId}?month={month}&year={year}`
- **Description:** View specific user's timesheets
- **Security:** Admin/Manager only (except own data)
- **Optional Parameters:** month, year (defaults to current month)

#### 2. **Filter by Month**
- **Endpoint:** `GET /api/timesheet/filterbymonth/{year}/{month}?userId={userId}`
- **Description:** View all timesheets for a specific month
- **Security:** Role-based access control
- **Optional Parameters:** userId (Admin can see all users)

#### 3. **Filter by Date Range**
- **Endpoint:** `GET /api/timesheet/filterbydaterange?startDate={startDate}&endDate={endDate}&userId={userId}`
- **Description:** View timesheets within a specific date range
- **Validation:** Max 365 days range, startDate ≤ endDate
- **Optional Parameters:** userId (Admin can see all users)

#### 4. **Filter by Specific Date**
- **Endpoint:** `GET /api/timesheet/filterbyspecificdate/{date}?userId={userId}`
- **Description:** View timesheets for a specific date
- **Features:** Shows weekend/holiday information
- **Optional Parameters:** userId (Admin can see all users)

---

## 📋 API Endpoints Reference

### **Current Month View (Default)**
```http
GET /api/timesheet/currentmonth
Authorization: Bearer {token}
```

**Response:**
```json
{
  "month": "July 2025",
  "year": 2025,
  "monthNumber": 7,
  "totalHours": 160.5,
  "overtimeHours": 12.5,
  "regularHours": 148.0,
  "totalDays": 22,
  "presentDays": 20,
  "absentDays": 1,
  "leaveDays": 1,
  "timesheets": [
    {
      "id": 1,
      "date": "2025-07-01T00:00:00",
      "workingHours": 8.0,
      "overtimeHours": 0.0,
      "task": "Development Work",
      "comment": "Working on new features",
      "category": 2,
      "userId": 123,
      "checkInTime": "09:00:00",
      "checkOutTime": "17:00:00",
      "breakStartTime": "12:00:00",
      "breakEndTime": "13:00:00",
      "breakHours": 1.0,
      "workLocation": "Office",
      "isWeekend": false,
      "isHoliday": false,
      "holidayName": null,
      "status": 3,
      "approvedBy": 456,
      "approvedDate": "2025-07-02T10:30:00",
      "approvalComment": "Approved",
      "createdDate": "2025-07-01T18:00:00",
      "updatedDate": "2025-07-02T10:30:00"
    }
  ]
}
```

### **Filter by User**
```http
GET /api/timesheet/filterbyuser/123?month=7&year=2025
Authorization: Bearer {token}
```

### **Filter by Month**
```http
GET /api/timesheet/filterbymonth/2025/7?userId=123
Authorization: Bearer {token}
```

### **Filter by Date Range**
```http
GET /api/timesheet/filterbydaterange?startDate=2025-07-01&endDate=2025-07-31&userId=123
Authorization: Bearer {token}
```

### **Filter by Specific Date**
```http
GET /api/timesheet/filterbyspecificdate/2025-07-01?userId=123
Authorization: Bearer {token}
```

**Specific Date Response:**
```json
{
  "date": "2025-07-01",
  "dateDisplay": "Tuesday, July 01, 2025",
  "userId": 123,
  "isWeekend": false,
  "isHoliday": false,
  "holidayName": null,
  "isWorkingDay": true,
  "totalRecords": 1,
  "totalHours": 8.0,
  "overtimeHours": 0.0,
  "timesheets": [...]
}
```

---

## 🔐 Security & Authorization

### **Role-Based Access Control**
- **Employee:** Can only view their own timesheets
- **Manager:** Can view team members' timesheets
- **Admin:** Can view all users' timesheets

### **Authentication Required**
All endpoints require valid JWT token in Authorization header:
```http
Authorization: Bearer {your-jwt-token}
```

---

## 📊 Enhanced Features

### **Weekend & Holiday Detection**
- Automatic weekend detection (Saturday/Sunday)
- Holiday framework ready for integration
- `isWeekend`, `isHoliday`, `holidayName` flags

### **Time Tracking System**
- **Check-in/Check-out Times:** Precise time tracking
- **Break Management:** Break start/end times with automatic deduction
- **Overtime Calculation:** Automatic calculation (8+ hours = overtime)
- **Working Hours Calculation:** Real-time calculation with break deduction

### **Approval Workflow**
- **Status Management:** Draft → Submitted → Approved/Rejected/Revised
- **Approval History:** Track who approved and when
- **Comments:** Approval/rejection comments
- **Bulk Operations:** Bulk approve multiple timesheets

### **Advanced Reporting**
- **Monthly Summaries:** Total hours, overtime, present/absent days
- **Date Range Reports:** Flexible reporting periods
- **User Summaries:** Group data by users (Admin view)
- **Performance Metrics:** Detailed analytics

---

## 🎯 Usage Examples

### **1. Employee Daily Workflow**
```javascript
// Check current month timesheets (default view)
const currentMonth = await fetch('/api/timesheet/currentmonth', {
  headers: { 'Authorization': 'Bearer ' + token }
});

// Check specific date for weekend/holiday
const dateCheck = await fetch('/api/timesheet/filterbyspecificdate/2025-07-01', {
  headers: { 'Authorization': 'Bearer ' + token }
});
```

### **2. Manager Monthly Review**
```javascript
// Review team member's monthly performance
const userMonth = await fetch('/api/timesheet/filterbyuser/123?month=7&year=2025', {
  headers: { 'Authorization': 'Bearer ' + token }
});

// Get all timesheets for specific month
const monthlyData = await fetch('/api/timesheet/filterbymonth/2025/7', {
  headers: { 'Authorization': 'Bearer ' + token }
});
```

### **3. Admin Reporting**
```javascript
// Generate quarterly report
const quarterlyReport = await fetch('/api/timesheet/filterbydaterange?startDate=2025-04-01&endDate=2025-06-30', {
  headers: { 'Authorization': 'Bearer ' + token }
});
```

---

## ⚡ Performance Optimization

### **Built-in Optimizations**
- **Date Range Limit:** Maximum 365 days to prevent performance issues
- **Efficient Queries:** Optimized database queries with proper indexing
- **Role-based Filtering:** Only fetch necessary data based on user role
- **Caching Ready:** Structure supports caching implementation

### **Best Practices**
- Use specific date ranges instead of broad queries
- Implement pagination for large datasets
- Cache frequently accessed current month data
- Use bulk operations for multiple timesheet updates

---

## 🎨 Frontend Integration

### **React/JavaScript Example**
```javascript
// TimeSheet Module Hook
const useTimesheetModule = () => {
  const [timesheets, setTimesheets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    view: 'currentmonth', // currentmonth, byuser, bymonth, byrange, bydate
    userId: null,
    startDate: null,
    endDate: null,
    month: null,
    year: null
  });

  const fetchTimesheets = async () => {
    setLoading(true);
    let endpoint = '/api/timesheet/';
    
    switch(filters.view) {
      case 'currentmonth':
        endpoint += 'currentmonth';
        break;
      case 'byuser':
        endpoint += `filterbyuser/${filters.userId}?month=${filters.month}&year=${filters.year}`;
        break;
      case 'bymonth':
        endpoint += `filterbymonth/${filters.year}/${filters.month}?userId=${filters.userId}`;
        break;
      case 'byrange':
        endpoint += `filterbydaterange?startDate=${filters.startDate}&endDate=${filters.endDate}&userId=${filters.userId}`;
        break;
      case 'bydate':
        endpoint += `filterbyspecificdate/${filters.startDate}?userId=${filters.userId}`;
        break;
    }

    try {
      const response = await fetch(endpoint, {
        headers: { 'Authorization': 'Bearer ' + getToken() }
      });
      const data = await response.json();
      setTimesheets(data);
    } catch (error) {
      console.error('Error fetching timesheets:', error);
    } finally {
      setLoading(false);
    }
  };

  return { timesheets, loading, filters, setFilters, fetchTimesheets };
};
```

---

## 🔄 Additional Utility Endpoints

### **Calculate Working Hours**
```http
GET /api/timesheet/calculatehours?date=2025-07-01&checkIn=09:00&checkOut=17:00&breakStart=12:00&breakEnd=13:00
```

### **Check Weekend/Holiday**
```http
GET /api/timesheet/checkweekendholiday/2025-07-01
```

### **Get Available Statuses**
```http
GET /api/timesheet/getstatuses
```

### **Get Available Categories**
```http
GET /api/timesheet/getcategories
```

### **Approval Operations**
```http
POST /api/timesheet/approve
POST /api/timesheet/reject
POST /api/timesheet/bulkapprove
```

---

## 🎉 Summary

The TimeSheet Module provides a complete solution for timesheet management with:

✅ **Default Current Month View** - Immediate access to current month data
✅ **Flexible Filtering** - By user, month, date range, and specific date
✅ **Advanced Time Tracking** - Check-in/out, breaks, overtime calculation
✅ **Weekend/Holiday Detection** - Automatic detection and flagging
✅ **Approval Workflow** - Complete approval process with status tracking
✅ **Role-based Security** - Proper access control for different user roles
✅ **Performance Optimized** - Efficient queries with validation and limits
✅ **Enterprise Ready** - Scalable architecture with comprehensive features

The API is now running at `http://localhost:5059` with all these features fully implemented and ready for integration! 🚀
