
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

namespace TimesheetManagement.API.Controllers
{
    [Route("api/[controller]/[action]")]
    [ApiController]
    [Authorize]
    public class TimesheetController : BaseController
    {
        private readonly ITimesheetService _timesheetService;
        private readonly IMapper _mapper;

        public TimesheetController(ITimesheetService timesheetService, IMapper mapper)
        {
            _timesheetService = timesheetService;
            _mapper = mapper;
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

        // GET: api/timesheet/getbyid/{id}
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var timesheet = await _timesheetService.GetByIdAsync(id);
            if (timesheet == null)
            {
                return CustomResult("Timesheet not found", HttpStatusCode.NotFound);
            }
            return CustomResult(timesheet);
        }

        // GET: api/timesheet/getbyuserid
        [HttpGet]
        public async Task<IActionResult> GetByUserId()
        {
            // Extract user ID from JWT token
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
            {
                return CustomResult("Invalid user token", HttpStatusCode.Unauthorized);
            }

            var timesheets = (await _timesheetService.GetByUserIdAsync(userId)).ToList();
            return CustomResult(timesheets);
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

        // POST: api/timesheet/create
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] TimesheetDto timesheetDto)
        {
            if (timesheetDto == null)
                return BadRequest("Timesheet data is null");
            if (!ModelState.IsValid)
                return CustomResult(ModelState, HttpStatusCode.BadRequest);
            var (success, error, result) = await _timesheetService.CreateTimesheetAsync(timesheetDto, User);
            if (!success)
                return CustomResult(error, HttpStatusCode.BadRequest);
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
        [Authorize(Roles = "Admin,Manager")]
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
        [Authorize(Roles = "Admin,Manager")]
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
        [Authorize(Roles = "Admin,Manager")]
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

        // GET: api/timesheet/calculatehours
        [HttpGet]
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

        // GET: api/timesheet/checkweekendholiday/{date}
        [HttpGet("{date}")]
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
    }
} 