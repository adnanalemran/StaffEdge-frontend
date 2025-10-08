
using CoreApiResponse;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System.Net;
using System.Security.Claims;
using Timesheet.DTO;
using TimesheetManagement.BLL.Interface;
using TimesheetManagement.DAL.Domain;
using AutoMapper;
using TimesheetManagement.BLL.Services;


namespace TimesheetManagement.API.Controllers
{
    [Route("api/[controller]/[action]")]
    [ApiController]
    [Authorize]
    public class TimesheetController : BaseController
    {
        private readonly ITimesheetService _timesheetService;
        private readonly IMapper _mapper;

        private readonly IUserService _userService;
       


        public TimesheetController(ITimesheetService timesheetService, IMapper mapper , IUserService userService)
        {
            _timesheetService = timesheetService;
            _mapper = mapper;
            _userService = userService;
        }

        // GET: api/timesheet/getall
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            // Extract user ID and role from JWT token
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            var roleClaim = User.FindFirst(ClaimTypes.Role);

            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
            {
                return CustomResult("Invalid user token", HttpStatusCode.Unauthorized);
            }

            // Check if user is Admin
            if (roleClaim != null && roleClaim.Value == "Admin")
            {
                // Admin can see all timesheets
                var timesheets = (await _timesheetService.GetAllAsync()).ToList();
                return CustomResult(timesheets);
            }
            else
            {
                // Regular users can only see their own timesheets
                var timesheets = (await _timesheetService.GetByUserIdAsync(userId)).ToList();
                return CustomResult(timesheets);
            }
        }

       

        // Keep only the GetAll method which already handles both Admin and regular user scenarios:
        [HttpGet]
        public async Task<IActionResult> MyGetAll()
        {
            // Extract user ID and role from JWT token
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            var roleClaim = User.FindFirst(ClaimTypes.Role);

            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
            {
                return CustomResult("Invalid user token", HttpStatusCode.Unauthorized);
            }

            // Check if user is Admin
            if (roleClaim != null && roleClaim.Value == "Admin")
            {
                // Admin can see all timesheets
                var timesheets = (await _timesheetService.GetAllAsync()).ToList();
                return CustomResult(timesheets);
            }
            else
            {
                // Regular users can only see their own timesheets
                var timesheets = (await _timesheetService.GetByUserIdAsync(userId)).ToList();
                return CustomResult(timesheets);
            }
        }


        // GET: api/timesheet/getbyid/{id}
        [HttpGet("{id}")]
        [Authorize]
        public async Task<IActionResult> GetById(int id)
        {
            var user = (await _userService.GetByIdAsync(id));
            if (user == null) {
                return CustomResult("User not found", HttpStatusCode.NotFound);
            }
            var findTimesheet = await _timesheetService.GetByUserIdAsync(user.Id);
            return CustomResult(findTimesheet);  
        }

        // GET: api/timesheet/getbytoken
        [HttpGet]
        [Authorize]
        public async Task<IActionResult> GetByToken()
        {
            // Extract user ID from JWT token
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
            {
                return CustomResult("Invalid user token", HttpStatusCode.Unauthorized);
            }
            var timesheets = (await _timesheetService.GetByUserIdAsync(userId)).ToList();
            return CustomResult($"User ID : {userId}", timesheets);
        }







        // GET: api/timesheet/getbydaterange
        [HttpGet]
        public async Task<IActionResult> GetByDateRange(DateTime startDate, DateTime endDate)
        {
            // Extract user ID from JWT token
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
            {
                return CustomResult("Invalid user token", HttpStatusCode.Unauthorized);
            }

            var timesheets = (await _timesheetService.GetByDateRangeAsync(userId, startDate, endDate)).ToList();
            return CustomResult(timesheets);
        }

        // GET: api/timesheet/getbycategory
        [HttpGet]
        public async Task<IActionResult> GetByCategory(Category category)
        {
            // Extract user ID from JWT token
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
            {
                return CustomResult("Invalid user token", HttpStatusCode.Unauthorized);
            }

            var timesheets = (await _timesheetService.GetByCategoryAsync(userId, category)).ToList();
            return CustomResult(timesheets);
        }

        // GET: api/timesheet/getbystatus
        [HttpGet]
        public async Task<IActionResult> GetByStatus(TimesheetStatus status)
        {
            // Extract user ID and role from JWT token
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            var roleClaim = User.FindFirst(ClaimTypes.Role);

            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
            {
                return CustomResult("Invalid user token", HttpStatusCode.Unauthorized);
            }

            var timesheets = await _timesheetService.GetByStatusAsync(status);

            // If user is not Admin, filter to show only their own timesheets
            if (roleClaim?.Value != "Admin")
            {
                timesheets = timesheets.Where(t => t.UserId == userId);
            }

            return CustomResult(timesheets.ToList());
        }

        // POST: api/timesheet/create
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] TimesheetDto timesheetDto)
        {
            if (timesheetDto == null)
                return BadRequest("Timesheet data is null");
            if (!ModelState.IsValid)
                return CustomResult(ModelState, HttpStatusCode.BadRequest);


            var (success, error, result) = await _timesheetService.CreateTimesheetAsync(timesheetDto, User);


           
            return CustomResult(result, HttpStatusCode.Created);
        }

        // PUT: api/timesheet/update/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] TimesheetDto timesheetDto)
        {
            if (timesheetDto == null)
                return BadRequest("Timesheet data is null");
            if (!ModelState.IsValid)
                return CustomResult(ModelState, HttpStatusCode.BadRequest);
            var (success, error, result) = await _timesheetService.UpdateTimesheetAsync(id, timesheetDto, User);
            if (!success)
                return CustomResult(error, HttpStatusCode.BadRequest);
            return CustomResult(result, HttpStatusCode.OK);
        }

        // DELETE: api/timesheet/delete/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var (success, error) = await _timesheetService.DeleteTimesheetAsync(id, User);
            if (!success)
                return CustomResult(error, HttpStatusCode.BadRequest);
            return CustomResult("Timesheet deleted successfully", HttpStatusCode.OK);
        }

        // GET: api/timesheet/getcategories
        [HttpGet]
        [AllowAnonymous]
        public IActionResult GetCategories()
        {
            var categories = Enum.GetValues(typeof(Category))
                .Cast<Category>()
                .Select(c => new { Value = (int)c, Name = c.ToString() })
                .ToList();

            return CustomResult(categories);
        }

        // GET: api/timesheet/getstatuses
        [HttpGet]
        [AllowAnonymous]
        public IActionResult GetStatuses()
        {
            var statuses = Enum.GetValues(typeof(TimesheetStatus))
                .Cast<TimesheetStatus>()
                .Select(s => new { Value = (int)s, Name = s.ToString() })
                .ToList();

            return CustomResult(statuses);
        }

        // GET: api/timesheet/getsummary/{userId}/{year}/{month}
        [HttpGet("{userId}/{year}/{month}")]
        [Authorize(Roles = "Admin,Employee")]
        public async Task<IActionResult> GetSummary(int userId, int year, int month)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            var roleClaim = User.FindFirst(ClaimTypes.Role);

            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int currentUserId))
            {
                return CustomResult("Invalid user token", HttpStatusCode.Unauthorized);
            }

            // Non-admin users can only view their own summary
            if (roleClaim?.Value != "Admin" && currentUserId != userId)
            {
                return CustomResult("You can only view your own timesheet summary", HttpStatusCode.Forbidden);
            }

            var (totalHours, overtimeHours) = await _timesheetService.GetMonthlyHoursAsync(userId, year, month);
            var summary = new
            {
                UserId = userId,
                Year = year,
                Month = month,
                TotalHours = totalHours,
                OvertimeHours = overtimeHours,
                RegularHours = totalHours - overtimeHours
            };

            return CustomResult(summary);
        }

        // POST: api/timesheet/approve
        [HttpPost]
        [Authorize(Roles = "Admin,Employee")]
        public async Task<IActionResult> Approve([FromBody] TimesheetApprovalDto dto)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int approverId))
            {
                return CustomResult("Invalid user token", HttpStatusCode.Unauthorized);
            }

            var (success, error) = await _timesheetService.ApproveTimesheetAsync(dto.TimesheetId, approverId, dto.ApprovalComment);

            if (!success)
            {
                return CustomResult(error, HttpStatusCode.BadRequest);
            }

            return CustomResult("Timesheet approved successfully");
        }

        // POST: api/timesheet/reject
        [HttpPost]
        [Authorize(Roles = "Admin,Employee")]
        public async Task<IActionResult> Reject([FromBody] TimesheetApprovalDto dto)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int approverId))
            {
                return CustomResult("Invalid user token", HttpStatusCode.Unauthorized);
            }

            var (success, error) = await _timesheetService.RejectTimesheetAsync(dto.TimesheetId, approverId, dto.ApprovalComment);

            if (!success)
            {
                return CustomResult(error, HttpStatusCode.BadRequest);
            }

            return CustomResult("Timesheet rejected successfully");
        }

        // POST: api/timesheet/bulkapprove
        [HttpPost]
        [Authorize(Roles = "Admin,Employee")]
        public async Task<IActionResult> BulkApprove([FromBody] BulkTimesheetApprovalDto dto)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int approverId))
            {
                return CustomResult("Invalid user token", HttpStatusCode.Unauthorized);
            }

            var (success, error) = await _timesheetService.BulkApproveTimesheetsAsync(dto.TimesheetIds, approverId, dto.ApprovalComment);

            if (!success)
            {
                return CustomResult(error, HttpStatusCode.BadRequest);
            }

            return CustomResult($"{dto.TimesheetIds.Count} timesheets processed successfully");
        }

        // GET: api/timesheet/calculatehours/datetime
        [HttpGet("calculatehours/datetime")]
        [AllowAnonymous]
        public async Task<IActionResult> CalculateHours([FromQuery] DateTime date, [FromQuery] string? checkIn, [FromQuery] string? checkOut, [FromQuery] string? breakStart = null, [FromQuery] string? breakEnd = null)
        {
            try
            {
                TimeOnly? checkInTime = string.IsNullOrEmpty(checkIn) ? null : TimeOnly.Parse(checkIn);
                TimeOnly? checkOutTime = string.IsNullOrEmpty(checkOut) ? null : TimeOnly.Parse(checkOut);
                TimeOnly? breakStartTime = string.IsNullOrEmpty(breakStart) ? null : TimeOnly.Parse(breakStart);
                TimeOnly? breakEndTime = string.IsNullOrEmpty(breakEnd) ? null : TimeOnly.Parse(breakEnd);

                var workingHours = await _timesheetService.CalculateWorkingHoursAsync(date, checkInTime, checkOutTime, breakStartTime, breakEndTime);
                var overtimeHours = await _timesheetService.CalculateOvertimeHoursAsync(workingHours, date);
                var isWeekend = await _timesheetService.IsWeekendAsync(date);
                var (isHoliday, holidayName) = await _timesheetService.IsHolidayAsync(date);

                var result = new
                {
                    WorkingHours = workingHours,
                    OvertimeHours = overtimeHours,
                    RegularHours = workingHours - overtimeHours,
                    IsWeekend = isWeekend,
                    IsHoliday = isHoliday,
                    HolidayName = holidayName,
                    BreakHours = breakStartTime.HasValue && breakEndTime.HasValue ?
                        (decimal)(breakEndTime.Value - breakStartTime.Value).TotalHours : 0
                };

                return CustomResult(result);
            }
            catch (FormatException)
            {
                return CustomResult("Invalid time format. Please use HH:mm format.", HttpStatusCode.BadRequest);
            }
        }

        // GET: api/timesheet/checkweekendholiday/datetime/{date}
        [HttpGet("datetime/{date}")]
        [AllowAnonymous]
        public async Task<IActionResult> CheckWeekendHoliday(DateTime date)
        {
            var isWeekend = await _timesheetService.IsWeekendAsync(date);
            var (isHoliday, holidayName) = await _timesheetService.IsHolidayAsync(date);

            var result = new
            {
                Date = date.ToString("yyyy-MM-dd"),
                IsWeekend = isWeekend,
                IsHoliday = isHoliday,
                HolidayName = holidayName,
                IsWorkingDay = !isWeekend && !isHoliday
            };

            return CustomResult(result);
        }

        // ============= TIMESHEET MODULE ENDPOINTS =============

        // GET: api/timesheet/currentmonth - Default view: Current Month's timesheet
        [HttpGet("currentmonth")]
        public async Task<IActionResult> CurrentMonth()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            var roleClaim = User.FindFirst(ClaimTypes.Role);

            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
            {
                return CustomResult("Invalid user token", HttpStatusCode.Unauthorized);
            }

            try
            {
                IEnumerable<TimesheetManagement.DAL.Domain.Timesheet> timesheets;

                // Admin can see all users' current month timesheets, others see only their own
                if (roleClaim?.Value == "Admin")
                {
                    var currentDate = DateTime.Now;
                    var startDate = new DateTime(currentDate.Year, currentDate.Month, 1);
                    var endDate = startDate.AddMonths(1).AddDays(-1);
                    timesheets = await _timesheetService.GetAllUsersTimesheetsAsync(startDate, endDate);
                }
                else
                {
                    timesheets = await _timesheetService.GetCurrentMonthTimesheetsAsync(userId);
                }

                var timesheetDtos = timesheets.Select(t => new
                {
                    Id = t.Id,
                    Date = t.Date,
                    WorkingHours = t.WorkingHours,
                    OvertimeHours = t.OvertimeHours,
                    Task = t.Task,
                    Comment = t.Comment,
                    Category = t.Category,
                    UserId = t.UserId,
                    CheckInTime = t.CheckInTime,
                    CheckOutTime = t.CheckOutTime,
                    BreakStartTime = t.BreakStartTime,
                    BreakEndTime = t.BreakEndTime,
                    BreakHours = t.BreakHours,
                    WorkLocation = t.WorkLocation,
                    IsWeekend = t.IsWeekend,
                    IsHoliday = t.IsHoliday,
                    HolidayName = t.HolidayName,
                    Status = t.Status,
                    ApprovedBy = t.ApprovedBy,
                    ApprovedDate = t.ApprovedDate,
                    ApprovalComment = t.ApprovalComment,
                    CreatedDate = t.CreatedDate,
                    UpdatedDate = t.UpdatedDate
                }).ToList();

                // Calculate summary for current month
                var now = DateTime.Now;
                var (totalHours, overtimeHours) = await _timesheetService.GetMonthlyHoursAsync(userId, now.Year, now.Month);

                var response = new
                {
                    Month = now.ToString("MMMM yyyy"),
                    Year = now.Year,
                    MonthNumber = now.Month,
                    TotalHours = totalHours,
                    OvertimeHours = overtimeHours,
                    RegularHours = totalHours - overtimeHours,
                    TotalDays = timesheetDtos.Count,
                    PresentDays = timesheetDtos.Count(t => t.Category == Category.Present),
                    AbsentDays = timesheetDtos.Count(t => t.Category == Category.Absent),
                    LeaveDays = timesheetDtos.Count(t => t.Category == Category.Leave),
                    Timesheets = timesheetDtos
                };

                return CustomResult(response);
            }
            catch (Exception ex)
            {
                return CustomResult($"Error retrieving current month timesheets: {ex.Message}", HttpStatusCode.InternalServerError);
            }
        }

        // GET: api/timesheet/filterbyuser/{userId}?month={month}&year={year}
        [HttpGet("{userId}")]
        [Authorize(Roles = "Admin,Employee")]
        public async Task<IActionResult> FilterByUser(int userId, [FromQuery] int? month = null, [FromQuery] int? year = null)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            var roleClaim = User.FindFirst(ClaimTypes.Role);

            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int currentUserId))
            {
                return CustomResult("Invalid user token", HttpStatusCode.Unauthorized);
            }

            // Non-admin users can only view their own timesheets
            if (roleClaim?.Value != "Admin" && roleClaim?.Value != "Employee" && currentUserId != userId)
            {
                return CustomResult("You can only view your own timesheets", HttpStatusCode.Forbidden);
            }

            try
            {
                // Default to current month if not specified
                var now = DateTime.Now;
                var targetYear = year ?? now.Year;
                var targetMonth = month ?? now.Month;

                var timesheets = await _timesheetService.GetTimesheetsByMonthAsync(userId, targetYear, targetMonth);
                var timesheetDtos = timesheets.Select(t => new { Id = t.Id, Date = t.Date, WorkingHours = t.WorkingHours, OvertimeHours = t.OvertimeHours, Task = t.Task, Comment = t.Comment, Category = t.Category, UserId = t.UserId, CheckInTime = t.CheckInTime, CheckOutTime = t.CheckOutTime, BreakStartTime = t.BreakStartTime, BreakEndTime = t.BreakEndTime, BreakHours = t.BreakHours, WorkLocation = t.WorkLocation, IsWeekend = t.IsWeekend, IsHoliday = t.IsHoliday, HolidayName = t.HolidayName, Status = t.Status, ApprovedBy = t.ApprovedBy, ApprovedDate = t.ApprovedDate, ApprovalComment = t.ApprovalComment, CreatedDate = t.CreatedDate, UpdatedDate = t.UpdatedDate }).ToList();

                var (totalHours, overtimeHours) = await _timesheetService.GetMonthlyHoursAsync(userId, targetYear, targetMonth);

                var response = new
                {
                    UserId = userId,
                    Month = new DateTime(targetYear, targetMonth, 1).ToString("MMMM yyyy"),
                    Year = targetYear,
                    MonthNumber = targetMonth,
                    TotalHours = totalHours,
                    OvertimeHours = overtimeHours,
                    RegularHours = totalHours - overtimeHours,
                    TotalDays = timesheetDtos.Count,
                    PresentDays = timesheetDtos.Count(t => t.Category == Category.Present),
                    AbsentDays = timesheetDtos.Count(t => t.Category == Category.Absent),
                    LeaveDays = timesheetDtos.Count(t => t.Category == Category.Leave),
                    Timesheets = timesheetDtos
                };

                return CustomResult(response);
            }
            catch (Exception ex)
            {
                return CustomResult($"Error retrieving timesheets by user: {ex.Message}", HttpStatusCode.InternalServerError);
            }
        }

        // GET: api/timesheet/filterbymonth/{year}/{month}?userId={userId}
        [HttpGet("{year}/{month}")]
        public async Task<IActionResult> FilterByMonth(int year, int month, [FromQuery] int? userId = null)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            var roleClaim = User.FindFirst(ClaimTypes.Role);

            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int currentUserId))
            {
                return CustomResult("Invalid user token", HttpStatusCode.Unauthorized);
            }

            try
            {
                IEnumerable<TimesheetManagement.DAL.Domain.Timesheet> timesheets;

                // Determine which user's timesheets to show
                if (userId.HasValue)
                {
                    // Non-admin users can only view their own timesheets
                    if (roleClaim?.Value != "Admin" && roleClaim?.Value != "Employee" && currentUserId != userId.Value)
                    {
                        return CustomResult("You can only view your own timesheets", HttpStatusCode.Forbidden);
                    }
                    timesheets = await _timesheetService.GetTimesheetsByMonthAsync(userId.Value, year, month);
                }
                else
                {
                    // If no userId specified, show current user's timesheets (or all for admin)
                    if (roleClaim?.Value == "Admin")
                    {
                        timesheets = await _timesheetService.GetTimesheetsByMonthAsync(null, year, month);
                    }
                    else
                    {
                        timesheets = await _timesheetService.GetTimesheetsByMonthAsync(currentUserId, year, month);
                    }
                }

                var timesheetDtos = timesheets.Select(t => new { Id = t.Id, Date = t.Date, WorkingHours = t.WorkingHours, OvertimeHours = t.OvertimeHours, Task = t.Task, Comment = t.Comment, Category = t.Category, UserId = t.UserId, CheckInTime = t.CheckInTime, CheckOutTime = t.CheckOutTime, BreakStartTime = t.BreakStartTime, BreakEndTime = t.BreakEndTime, BreakHours = t.BreakHours, WorkLocation = t.WorkLocation, IsWeekend = t.IsWeekend, IsHoliday = t.IsHoliday, HolidayName = t.HolidayName, Status = t.Status, ApprovedBy = t.ApprovedBy, ApprovedDate = t.ApprovedDate, ApprovalComment = t.ApprovalComment, CreatedDate = t.CreatedDate, UpdatedDate = t.UpdatedDate }).ToList();

                // Group by user if showing multiple users
                var groupedData = userId.HasValue || roleClaim?.Value != "Admin"
                    ? null
                    : timesheetDtos.GroupBy(t => t.UserId)
                                  .Select(g => new
                                  {
                                      UserId = g.Key,
                                      UserName = $"User {g.Key}", // TODO: Join with User table for actual name
                                      TotalHours = g.Sum(t => t.WorkingHours),
                                      OvertimeHours = g.Sum(t => t.OvertimeHours),
                                      TotalDays = g.Count(),
                                      PresentDays = g.Count(t => t.Category == Category.Present),
                                      AbsentDays = g.Count(t => t.Category == Category.Absent)
                                  }).ToList();

                var response = new
                {
                    Month = new DateTime(year, month, 1).ToString("MMMM yyyy"),
                    Year = year,
                    MonthNumber = month,
                    UserId = userId,
                    TotalRecords = timesheetDtos.Count,
                    UserSummaries = groupedData,
                    Timesheets = timesheetDtos
                };

                return CustomResult(response);
            }
            catch (Exception ex)
            {
                return CustomResult($"Error retrieving timesheets by month: {ex.Message}", HttpStatusCode.InternalServerError);
            }
        }

        // GET: api/timesheet/filterbydaterange?startDate={startDate}&endDate={endDate}&userId={userId}
        [HttpGet]
        public async Task<IActionResult> FilterByDateRange([FromQuery] DateTime startDate, [FromQuery] DateTime endDate, [FromQuery] int? userId = null)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            var roleClaim = User.FindFirst(ClaimTypes.Role);

            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int currentUserId))
            {
                return CustomResult("Invalid user token", HttpStatusCode.Unauthorized);
            }

            // Validate date range
            if (startDate > endDate)
            {
                return CustomResult("Start date cannot be greater than end date", HttpStatusCode.BadRequest);
            }

            // Limit date range to prevent performance issues (max 1 year)
            if ((endDate - startDate).TotalDays > 365)
            {
                return CustomResult("Date range cannot exceed 365 days", HttpStatusCode.BadRequest);
            }

            try
            {
                IEnumerable<TimesheetManagement.DAL.Domain.Timesheet> timesheets;

                // Determine which user's timesheets to show
                if (userId.HasValue)
                {
                    // Non-admin users can only view their own timesheets
                    if (roleClaim?.Value != "Admin" && roleClaim?.Value != "Employee" && currentUserId != userId.Value)
                    {
                        return CustomResult("You can only view your own timesheets", HttpStatusCode.Forbidden);
                    }
                    timesheets = await _timesheetService.GetTimesheetsByDateRangeAsync(userId.Value, startDate, endDate);
                }
                else
                {
                    // If no userId specified, show current user's timesheets (or all for admin)
                    if (roleClaim?.Value == "Admin")
                    {
                        timesheets = await _timesheetService.GetTimesheetsByDateRangeAsync(null, startDate, endDate);
                    }
                    else
                    {
                        timesheets = await _timesheetService.GetTimesheetsByDateRangeAsync(currentUserId, startDate, endDate);
                    }
                }

                var timesheetDtos = timesheets.Select(t => new { Id = t.Id, Date = t.Date, WorkingHours = t.WorkingHours, OvertimeHours = t.OvertimeHours, Task = t.Task, Comment = t.Comment, Category = t.Category, UserId = t.UserId, CheckInTime = t.CheckInTime, CheckOutTime = t.CheckOutTime, BreakStartTime = t.BreakStartTime, BreakEndTime = t.BreakEndTime, BreakHours = t.BreakHours, WorkLocation = t.WorkLocation, IsWeekend = t.IsWeekend, IsHoliday = t.IsHoliday, HolidayName = t.HolidayName, Status = t.Status, ApprovedBy = t.ApprovedBy, ApprovedDate = t.ApprovedDate, ApprovalComment = t.ApprovalComment, CreatedDate = t.CreatedDate, UpdatedDate = t.UpdatedDate }).ToList();

                // Calculate summary for the date range
                var totalHours = timesheetDtos.Sum(t => t.WorkingHours);
                var overtimeHours = timesheetDtos.Sum(t => t.OvertimeHours);

                // Group by user if showing multiple users
                var userSummaries = userId.HasValue || roleClaim?.Value != "Admin"
                    ? null
                    : timesheetDtos.GroupBy(t => t.UserId)
                                  .Select(g => new
                                  {
                                      UserId = g.Key,
                                      UserName = $"User {g.Key}", // TODO: Join with User table for actual name
                                      TotalHours = g.Sum(t => t.WorkingHours),
                                      OvertimeHours = g.Sum(t => t.OvertimeHours),
                                      TotalDays = g.Count(),
                                      PresentDays = g.Count(t => t.Category == Category.Present),
                                      AbsentDays = g.Count(t => t.Category == Category.Absent),
                                      LeaveDays = g.Count(t => t.Category == Category.Leave)
                                  }).ToList();

                var response = new
                {
                    StartDate = startDate.ToString("yyyy-MM-dd"),
                    EndDate = endDate.ToString("yyyy-MM-dd"),
                    DateRange = $"{startDate:MMM dd, yyyy} - {endDate:MMM dd, yyyy}",
                    TotalDays = (endDate - startDate).Days + 1,
                    UserId = userId,
                    TotalHours = totalHours,
                    OvertimeHours = overtimeHours,
                    RegularHours = totalHours - overtimeHours,
                    TotalRecords = timesheetDtos.Count,
                    PresentDays = timesheetDtos.Count(t => t.Category == Category.Present),
                    AbsentDays = timesheetDtos.Count(t => t.Category == Category.Absent),
                    LeaveDays = timesheetDtos.Count(t => t.Category == Category.Leave),
                    UserSummaries = userSummaries,
                    Timesheets = timesheetDtos
                };

                return CustomResult(response);
            }
            catch (Exception ex)
            {
                return CustomResult($"Error retrieving timesheets by date range: {ex.Message}", HttpStatusCode.InternalServerError);
            }
        }

        // GET: api/timesheet/filterbyspecificdate/{date}?userId={userId}
        [HttpGet("{date}")]
        public async Task<IActionResult> FilterBySpecificDate(DateTime date, [FromQuery] int? userId = null)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            var roleClaim = User.FindFirst(ClaimTypes.Role);

            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int currentUserId))
            {
                return CustomResult("Invalid user token", HttpStatusCode.Unauthorized);
            }

            try
            {
                IEnumerable<TimesheetManagement.DAL.Domain.Timesheet> timesheets;

                // Determine which user's timesheets to show
                if (userId.HasValue)
                {
                    // Non-admin users can only view their own timesheets
                    if (roleClaim?.Value != "Admin" && roleClaim?.Value != "Employee" && currentUserId != userId.Value)
                    {
                        return CustomResult("You can only view your own timesheets", HttpStatusCode.Forbidden);
                    }
                    timesheets = await _timesheetService.GetTimesheetsBySpecificDateAsync(userId.Value, date);
                }
                else
                {
                    // If no userId specified, show current user's timesheets (or all for admin)
                    if (roleClaim?.Value == "Admin")
                    {
                        timesheets = await _timesheetService.GetTimesheetsBySpecificDateAsync(null, date);
                    }
                    else
                    {
                        timesheets = await _timesheetService.GetTimesheetsBySpecificDateAsync(currentUserId, date);
                    }
                }

                var timesheetDtos = timesheets.Select(t => new { Id = t.Id, Date = t.Date, WorkingHours = t.WorkingHours, OvertimeHours = t.OvertimeHours, Task = t.Task, Comment = t.Comment, Category = t.Category, UserId = t.UserId, CheckInTime = t.CheckInTime, CheckOutTime = t.CheckOutTime, BreakStartTime = t.BreakStartTime, BreakEndTime = t.BreakEndTime, BreakHours = t.BreakHours, WorkLocation = t.WorkLocation, IsWeekend = t.IsWeekend, IsHoliday = t.IsHoliday, HolidayName = t.HolidayName, Status = t.Status, ApprovedBy = t.ApprovedBy, ApprovedDate = t.ApprovedDate, ApprovalComment = t.ApprovalComment, CreatedDate = t.CreatedDate, UpdatedDate = t.UpdatedDate }).ToList();

                // Get date information
                var isWeekend = await _timesheetService.IsWeekendAsync(date);
                var (isHoliday, holidayName) = await _timesheetService.IsHolidayAsync(date);

                var response = new
                {
                    Date = date.ToString("yyyy-MM-dd"),
                    DateDisplay = date.ToString("dddd, MMMM dd, yyyy"),
                    UserId = userId,
                    IsWeekend = isWeekend,
                    IsHoliday = isHoliday,
                    HolidayName = holidayName,
                    IsWorkingDay = !isWeekend && !isHoliday,
                    TotalRecords = timesheetDtos.Count,
                    TotalHours = timesheetDtos.Sum(t => t.WorkingHours),
                    OvertimeHours = timesheetDtos.Sum(t => t.OvertimeHours),
                    Timesheets = timesheetDtos
                };

                return CustomResult(response);
            }
            catch (Exception ex)
            {
                return CustomResult($"Error retrieving timesheets by specific date: {ex.Message}", HttpStatusCode.InternalServerError);
            }
        }

        // GET: api/timesheet/getTimesheetReports
        [HttpGet]
        public async Task<IActionResult> GetTimesheetReports(string startDate, string endDate)
        {
            try
            {
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
                var roleClaim = User.FindFirst(ClaimTypes.Role);

                if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
                {
                    return CustomResult("Invalid user token", HttpStatusCode.Unauthorized);
                }

                if (!DateTime.TryParse(startDate, out DateTime start) || !DateTime.TryParse(endDate, out DateTime end))
                {
                    return CustomResult("Invalid date format", HttpStatusCode.BadRequest);
                }

                IEnumerable<TimesheetManagement.DAL.Domain.Timesheet> timesheets;

                // Check if user is Admin
                if (roleClaim != null && roleClaim.Value == "Admin")
                {
                    // Admin can see all timesheets
                    timesheets = await _timesheetService.GetByDateRangeAllUsersAsync(start, end);
                }
                else
                {
                    // Regular users can only see their own timesheets
                    timesheets = await _timesheetService.GetByDateRangeAsync(userId, start, end);
                }

                var reportData = timesheets.Select(t => new
                {
                    Id = t.Id,
                    Date = t.Date,
                    Task = t.Task,
                    Category = t.Category,
                    WorkingHours = t.WorkingHours,
                    OvertimeHours = t.OvertimeHours,
                    CheckInTime = t.CheckInTime?.ToString("HH:mm"),
                    CheckOutTime = t.CheckOutTime?.ToString("HH:mm"),
                    BreakStartTime = t.BreakStartTime?.ToString("HH:mm"),
                    BreakEndTime = t.BreakEndTime?.ToString("HH:mm"),
                    Status = t.Status,
                    WorkLocation = t.WorkLocation,
                    UserId = t.UserId,
                    User = roleClaim != null && roleClaim.Value == "Admin" ? new { UserName = t.User?.Name ?? $"User {t.UserId}" } : null
                }).ToList();

                return CustomResult(reportData);
            }
            catch (Exception ex)
            {
                return CustomResult($"Error retrieving timesheet reports: {ex.Message}", HttpStatusCode.InternalServerError);
            }
        }

        // GET: api/timesheet/getTimesheetSummary
        [HttpGet]
        public async Task<IActionResult> GetTimesheetSummary(string startDate, string endDate)
        {
            try
            {
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
                var roleClaim = User.FindFirst(ClaimTypes.Role);

                if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
                {
                    return CustomResult("Invalid user token", HttpStatusCode.Unauthorized);
                }

                if (!DateTime.TryParse(startDate, out DateTime start) || !DateTime.TryParse(endDate, out DateTime end))
                {
                    return CustomResult("Invalid date format", HttpStatusCode.BadRequest);
                }

                IEnumerable<TimesheetManagement.DAL.Domain.Timesheet> timesheets;

                // Check if user is Admin
                if (roleClaim != null && roleClaim.Value == "Admin")
                {
                    // Admin can see all timesheets
                    timesheets = await _timesheetService.GetByDateRangeAllUsersAsync(start, end);
                }
                else
                {
                    // Regular users can only see their own timesheets
                    timesheets = await _timesheetService.GetByDateRangeAsync(userId, start, end);
                }

                var totalHours = timesheets.Sum(t => t.WorkingHours);
                var overtimeHours = timesheets.Sum(t => t.OvertimeHours);
                var workingDays = timesheets.Where(t => t.Category == Category.Present).Count();
                var averageHoursPerDay = workingDays > 0 ? Math.Round(totalHours / workingDays, 2) : 0;

                var summary = new
                {
                    TotalHours = totalHours,
                    OvertimeHours = overtimeHours,
                    WorkingDays = workingDays,
                    AverageHoursPerDay = averageHoursPerDay,
                    TotalEntries = timesheets.Count(),
                    AbsentDays = timesheets.Where(t => t.Category == Category.Absent).Count(),
                    LeaveDays = timesheets.Where(t => t.Category == Category.Leave).Count()
                };

                return CustomResult(summary);
            }
            catch (Exception ex)
            {
                return CustomResult($"Error retrieving timesheet summary: {ex.Message}", HttpStatusCode.InternalServerError);
            }
        }

        // GET: api/timesheet/summary - Alias for GetTimesheetSummary
        [HttpGet]
        public async Task<IActionResult> Summary(string startDate, string endDate)
        {
            // This is an alias for GetTimesheetSummary to match frontend expectations
            return await GetTimesheetSummary(startDate, endDate);
        }



        // Fix for CS0165: Use of unassigned local variable 'parsedBreakStart' and 'parsedBreakEnd'
        // The variables 'parsedBreakStart' and 'parsedBreakEnd' must be declared before use in the TryParse pattern.

        [HttpGet("calculatehours")]
        [AllowAnonymous]
        public async Task<IActionResult> CalculateHoursFromQuery([FromQuery] string date, [FromQuery] string checkIn, [FromQuery] string checkOut, [FromQuery] string? breakStart = null, [FromQuery] string? breakEnd = null)
        {
            try
            {
                if (!DateTime.TryParse(date, out DateTime workDate))
                {
                    return CustomResult("Invalid date format. Please use YYYY-MM-DD format.", HttpStatusCode.BadRequest);
                }

                if (!TimeOnly.TryParse(checkIn, out TimeOnly checkInTime))
                {
                    return CustomResult("Invalid check-in time format. Please use HH:mm format.", HttpStatusCode.BadRequest);
                }

                if (!TimeOnly.TryParse(checkOut, out TimeOnly checkOutTime))
                {
                    return CustomResult("Invalid check-out time format. Please use HH:mm format.", HttpStatusCode.BadRequest);
                }

                TimeOnly? breakStartTime = null;
                TimeOnly? breakEndTime = null;

                TimeOnly parsedBreakStart;
                if (!string.IsNullOrEmpty(breakStart))
                {
                    if (!TimeOnly.TryParse(breakStart, out parsedBreakStart))
                    {
                        return CustomResult("Invalid break start time format. Please use HH:mm format.", HttpStatusCode.BadRequest);
                    }
                    breakStartTime = parsedBreakStart;
                }

                TimeOnly parsedBreakEnd;
                if (!string.IsNullOrEmpty(breakEnd))
                {
                    if (!TimeOnly.TryParse(breakEnd, out parsedBreakEnd))
                    {
                        return CustomResult("Invalid break end time format. Please use HH:mm format.", HttpStatusCode.BadRequest);
                    }
                    breakEndTime = parsedBreakEnd;
                }

                var calculatedHours = await _timesheetService.CalculateWorkingHoursWithDetailsAsync(workDate, checkInTime, checkOutTime, breakStartTime, breakEndTime);

                return CustomResult(calculatedHours);
            }
            catch (Exception ex)
            {
                return CustomResult($"Error calculating hours: {ex.Message}", HttpStatusCode.InternalServerError);
            }
        }
    }
    } 
