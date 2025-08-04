using EF.Core.Repository.Manager;
using TimesheetManagement.DAL.Domain;
using TimesheetManagement.DAL.Interface;
using TimesheetManagement.BLL.Interface;
using System.Security.Claims;
using System.Net;

namespace TimesheetManagement.BLL.Services
{
    public class TimesheetService : CommonManager<TimesheetManagement.DAL.Domain.Timesheet>, ITimesheetService
    {
        private readonly ITimesheetRepository _timesheetRepository;
        private readonly ILeaveApplicationRepository _leaveApplicationRepository;
        
        public TimesheetService(
            ITimesheetRepository timesheetRepository, 
            ILeaveApplicationRepository leaveApplicationRepository) : base(timesheetRepository)
        {
            _timesheetRepository = timesheetRepository;
            _leaveApplicationRepository = leaveApplicationRepository;
        }

        public async Task<TimesheetManagement.DAL.Domain.Timesheet?> GetByIdAsync(int id)
        {
            return await Task.FromResult(GetFirstOrDefault(x => x.Id == id));
        }

        public async Task<IEnumerable<TimesheetManagement.DAL.Domain.Timesheet>> GetByUserIdAsync(int userId)
        {
            return await _timesheetRepository.GetByUserIdAsync(userId);
        }

        public async Task<IEnumerable<TimesheetManagement.DAL.Domain.Timesheet>> GetByDateRangeAsync(int userId, DateTime startDate, DateTime endDate)
        {
            return await _timesheetRepository.GetByDateRangeAsync(userId, startDate, endDate);
        }

        public async Task<IEnumerable<TimesheetManagement.DAL.Domain.Timesheet>> GetByCategoryAsync(int userId, Category category)
        {
            return await Task.FromResult(Get(x => x.UserId == userId && x.Category == category));
        }

        public async Task<IEnumerable<TimesheetManagement.DAL.Domain.Timesheet>> GetByStatusAsync(TimesheetStatus status)
        {
            return await Task.FromResult(Get(x => x.Status == status));
        }

        public async Task<(bool Success, string? Error, TimesheetManagement.DAL.Domain.Timesheet? Result)> CreateTimesheetAsync(Timesheet.DTO.TimesheetDto dto, ClaimsPrincipal user)
        {
            var userIdClaim = user.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
                return (false, "Invalid user token", null);

            // Check if user is on approved leave for this date
            var isOnLeave = await IsUserOnLeaveAsync(userId, dto.Date);
            if (isOnLeave)
                return (false, "Cannot create timesheet for a date when you are on approved leave", null);

            // Handle Absent category logic
            if (dto.Category == Category.Absent)
            {
                dto.WorkingHours = 0;
                if (string.IsNullOrWhiteSpace(dto.Task))
                    dto.Task = "Absent";
            }

            // Map DTO to entity with enhanced fields
            var timesheet = new TimesheetManagement.DAL.Domain.Timesheet
            {
                Date = dto.Date,
                WorkingHours = dto.WorkingHours,
                OvertimeHours = dto.OvertimeHours,
                Task = dto.Task,
                Comment = dto.Comment,
                Category = dto.Category,
                UserId = userId,
                CheckInTime = dto.CheckInTime,
                CheckOutTime = dto.CheckOutTime,
                BreakStartTime = dto.BreakStartTime,
                BreakEndTime = dto.BreakEndTime,
                BreakHours = dto.BreakHours,
                WorkLocation = dto.WorkLocation,
                IsWeekend = await IsWeekendAsync(dto.Date),
                Status = TimesheetStatus.Draft,
                CreatedDate = DateTime.Now
            };

            // Set holiday information
            var (isHoliday, holidayName) = await IsHolidayAsync(dto.Date);
            timesheet.IsHoliday = isHoliday;
            timesheet.HolidayName = holidayName;

            await AddAsync(timesheet);
            return (true, null, timesheet);
        }

        public async Task<(bool Success, string? Error, TimesheetManagement.DAL.Domain.Timesheet? Result)> UpdateTimesheetAsync(int id, Timesheet.DTO.TimesheetDto dto, ClaimsPrincipal user)
        {
            var existingTimesheet = await GetByIdAsync(id);
            if (existingTimesheet == null)
                return (false, "Timesheet not found", null);

            var userIdClaim = user.FindFirst(ClaimTypes.NameIdentifier);
            var roleClaim = user.FindFirst(ClaimTypes.Role);
            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
                return (false, "Invalid user token", null);

            // Check if user is Admin or the owner of the timesheet
            if (roleClaim != null && roleClaim.Value == "Admin")
            {
                // Admin can edit any timesheet
            }
            else if (existingTimesheet.UserId != userId)
            {
                return (false, "You can only update your own timesheets", null);
            }

            // Check if user is on approved leave for this date
            if (await IsUserOnLeaveAsync(existingTimesheet.UserId, dto.Date))
            {
                return (false, "Cannot update timesheet for dates when you have approved leave", null);
            }

            // Handle Absent category logic
            if (dto.Category == Category.Absent)
            {
                dto.WorkingHours = 0;
                if (string.IsNullOrWhiteSpace(dto.Task))
                    dto.Task = "Absent";
            }

            // Update the existing timesheet with enhanced fields
            existingTimesheet.Date = dto.Date;
            existingTimesheet.WorkingHours = dto.WorkingHours;
            existingTimesheet.OvertimeHours = dto.OvertimeHours;
            existingTimesheet.Task = dto.Task;
            existingTimesheet.Comment = dto.Comment;
            existingTimesheet.Category = dto.Category;
            existingTimesheet.CheckInTime = dto.CheckInTime;
            existingTimesheet.CheckOutTime = dto.CheckOutTime;
            existingTimesheet.BreakStartTime = dto.BreakStartTime;
            existingTimesheet.BreakEndTime = dto.BreakEndTime;
            existingTimesheet.BreakHours = dto.BreakHours;
            existingTimesheet.WorkLocation = dto.WorkLocation;
            existingTimesheet.IsWeekend = await IsWeekendAsync(dto.Date);
            existingTimesheet.UpdatedDate = DateTime.Now;

            // Update holiday information
            var (isHoliday, holidayName) = await IsHolidayAsync(dto.Date);
            existingTimesheet.IsHoliday = isHoliday;
            existingTimesheet.HolidayName = holidayName;

            await UpdateAsync(existingTimesheet);
            return (true, null, existingTimesheet);
        }

        public async Task<(bool Success, string? Error)> DeleteTimesheetAsync(int id, ClaimsPrincipal user)
        {
            var timesheet = await GetByIdAsync(id);
            if (timesheet == null)
                return (false, "Timesheet not found");

            var userIdClaim = user.FindFirst(ClaimTypes.NameIdentifier);
            var roleClaim = user.FindFirst(ClaimTypes.Role);
            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
                return (false, "Invalid user token");

            // Check if user is Admin or the owner of the timesheet
            if (roleClaim != null && roleClaim.Value == "Admin")
            {
                // Admin can delete any timesheet
            }
            else if (timesheet.UserId != userId)
            {
                return (false, "You can only delete your own timesheets");
            }

            await DeleteAsync(timesheet);
            return (true, null);
        }

        // Enhanced methods implementation
        public async Task<bool> IsWeekendAsync(DateTime date)
        {
            return await Task.FromResult(date.DayOfWeek == DayOfWeek.Saturday || date.DayOfWeek == DayOfWeek.Sunday);
        }

        public async Task<(bool IsHoliday, string? HolidayName)> IsHolidayAsync(DateTime date)
        {
            // TODO: Implement holiday checking logic against Holiday table
            // For now, return false - this should be enhanced to check against a holidays database
            return await Task.FromResult<(bool IsHoliday, string? HolidayName)>((false, null));
        }

        public async Task<(bool Success, string? Error)> ApproveTimesheetAsync(int timesheetId, int approverId, string? comment = null)
        {
            var timesheet = await GetByIdAsync(timesheetId);
            if (timesheet == null)
                return (false, "Timesheet not found");

            if (timesheet.Status != TimesheetStatus.Submitted)
                return (false, "Only submitted timesheets can be approved");

            timesheet.Status = TimesheetStatus.Approved;
            timesheet.ApprovedBy = approverId;
            timesheet.ApprovedDate = DateTime.Now;
            timesheet.ApprovalComment = comment;
            timesheet.UpdatedDate = DateTime.Now;

            await UpdateAsync(timesheet);
            return (true, null);
        }

        public async Task<(bool Success, string? Error)> RejectTimesheetAsync(int timesheetId, int approverId, string? comment = null)
        {
            var timesheet = await GetByIdAsync(timesheetId);
            if (timesheet == null)
                return (false, "Timesheet not found");

            if (timesheet.Status != TimesheetStatus.Submitted)
                return (false, "Only submitted timesheets can be rejected");

            timesheet.Status = TimesheetStatus.Rejected;
            timesheet.ApprovedBy = approverId;
            timesheet.ApprovedDate = DateTime.Now;
            timesheet.ApprovalComment = comment;
            timesheet.UpdatedDate = DateTime.Now;

            await UpdateAsync(timesheet);
            return (true, null);
        }

        public async Task<(bool Success, string? Error)> BulkApproveTimesheetsAsync(List<int> timesheetIds, int approverId, string? comment = null)
        {
            var timesheets = Get(t => timesheetIds.Contains(t.Id) && t.Status == TimesheetStatus.Submitted);
            
            if (!timesheets.Any())
                return (false, "No valid timesheets found for approval");

            foreach (var timesheet in timesheets)
            {
                timesheet.Status = TimesheetStatus.Approved;
                timesheet.ApprovedBy = approverId;
                timesheet.ApprovedDate = DateTime.Now;
                timesheet.ApprovalComment = comment;
                timesheet.UpdatedDate = DateTime.Now;
            }

            foreach (var timesheet in timesheets)
            {
                await UpdateAsync(timesheet);
            }

            return (true, null);
        }

        public async Task<decimal> CalculateWorkingHoursAsync(DateTime date, TimeOnly? checkIn, TimeOnly? checkOut, TimeOnly? breakStart = null, TimeOnly? breakEnd = null)
        {
            if (!checkIn.HasValue || !checkOut.HasValue)
                return 0;

            var totalMinutes = (checkOut.Value - checkIn.Value).TotalMinutes;
            
            // Subtract break time if provided
            if (breakStart.HasValue && breakEnd.HasValue && breakEnd > breakStart)
            {
                var breakMinutes = (breakEnd.Value - breakStart.Value).TotalMinutes;
                totalMinutes -= breakMinutes;
            }

            return await Task.FromResult((decimal)(totalMinutes / 60));
        }

        public async Task<decimal> CalculateOvertimeHoursAsync(decimal workingHours, DateTime date)
        {
            // Standard working hours per day (8 hours)
            const decimal standardHours = 8;
            
            // Check if it's weekend (usually overtime)
            var isWeekend = await IsWeekendAsync(date);
            if (isWeekend)
                return workingHours; // All weekend hours are overtime

            // Calculate overtime for weekdays
            return await Task.FromResult(workingHours > standardHours ? workingHours - standardHours : 0);
        }

        public async Task<(decimal TotalHours, decimal OvertimeHours)> GetMonthlyHoursAsync(int userId, int year, int month)
        {
            var startDate = new DateTime(year, month, 1);
            var endDate = startDate.AddMonths(1).AddDays(-1);
            
            var timesheets = await GetByDateRangeAsync(userId, startDate, endDate);
            
            var totalHours = timesheets.Sum(t => t.WorkingHours);
            var overtimeHours = timesheets.Sum(t => t.OvertimeHours);
            
            return (totalHours, overtimeHours);
        }

        // TimeSheet Module specific methods
        public async Task<IEnumerable<TimesheetManagement.DAL.Domain.Timesheet>> GetCurrentMonthTimesheetsAsync(int userId)
        {
            var now = DateTime.Now;
            var startDate = new DateTime(now.Year, now.Month, 1);
            var endDate = startDate.AddMonths(1).AddDays(-1);
            
            return await GetByDateRangeAsync(userId, startDate, endDate);
        }

        public async Task<IEnumerable<TimesheetManagement.DAL.Domain.Timesheet>> GetAllUsersTimesheetsAsync(DateTime startDate, DateTime endDate)
        {
            return await Task.FromResult(Get(t => t.Date >= startDate && t.Date <= endDate)
                .OrderByDescending(t => t.Date)
                .ThenBy(t => t.UserId));
        }

        public async Task<IEnumerable<TimesheetManagement.DAL.Domain.Timesheet>> GetTimesheetsByMonthAsync(int? userId, int year, int month)
        {
            var startDate = new DateTime(year, month, 1);
            var endDate = startDate.AddMonths(1).AddDays(-1);
            
            if (userId.HasValue)
            {
                return await GetByDateRangeAsync(userId.Value, startDate, endDate);
            }
            else
            {
                return await GetAllUsersTimesheetsAsync(startDate, endDate);
            }
        }

        public async Task<IEnumerable<TimesheetManagement.DAL.Domain.Timesheet>> GetTimesheetsByDateRangeAsync(int? userId, DateTime startDate, DateTime endDate)
        {
            if (userId.HasValue)
            {
                return await GetByDateRangeAsync(userId.Value, startDate, endDate);
            }
            else
            {
                return await GetAllUsersTimesheetsAsync(startDate, endDate);
            }
        }

        public async Task<IEnumerable<TimesheetManagement.DAL.Domain.Timesheet>> GetTimesheetsBySpecificDateAsync(int? userId, DateTime specificDate)
        {
            if (userId.HasValue)
            {
                return await Task.FromResult(Get(t => t.UserId == userId.Value && t.Date.Date == specificDate.Date)
                    .OrderByDescending(t => t.CreatedDate));
            }
            else
            {
                return await Task.FromResult(Get(t => t.Date.Date == specificDate.Date)
                    .OrderBy(t => t.UserId)
                    .ThenByDescending(t => t.CreatedDate));
            }
        }

        public async Task<IEnumerable<TimesheetManagement.DAL.Domain.Timesheet>> GetByDateRangeAllUsersAsync(DateTime startDate, DateTime endDate)
        {
            return await Task.FromResult(Get(t => t.Date.Date >= startDate.Date && t.Date.Date <= endDate.Date)
                .OrderBy(t => t.Date)
                .ThenBy(t => t.UserId));
        }

        public async Task<object> CalculateWorkingHoursWithDetailsAsync(DateTime date, TimeOnly checkIn, TimeOnly checkOut, TimeOnly? breakStart = null, TimeOnly? breakEnd = null)
        {
            return await Task.Run(() =>
            {
                try
                {
                    var totalMinutes = (checkOut.ToTimeSpan() - checkIn.ToTimeSpan()).TotalMinutes;
                    
                    if (totalMinutes < 0)
                    {
                        totalMinutes += 24 * 60; // Handle overnight shifts
                    }

                    // Calculate break time
                    var breakMinutes = 0.0;
                    if (breakStart.HasValue && breakEnd.HasValue)
                    {
                        breakMinutes = (breakEnd.Value.ToTimeSpan() - breakStart.Value.ToTimeSpan()).TotalMinutes;
                        if (breakMinutes < 0)
                        {
                            breakMinutes += 24 * 60; // Handle overnight breaks
                        }
                    }

                    var workingMinutes = totalMinutes - breakMinutes;
                    var workingHours = Math.Round((decimal)(workingMinutes / 60), 2);
                    var breakHours = Math.Round((decimal)(breakMinutes / 60), 2);

                    // Calculate overtime (assuming 8 hours is standard)
                    var standardHours = 8m;
                    var overtimeHours = workingHours > standardHours ? workingHours - standardHours : 0m;
                    var regularHours = workingHours > standardHours ? standardHours : workingHours;

                    return new
                    {
                        WorkingHours = workingHours,
                        RegularHours = regularHours,
                        OvertimeHours = overtimeHours,
                        BreakHours = breakHours,
                        TotalMinutes = (int)totalMinutes,
                        WorkingMinutes = (int)workingMinutes,
                        BreakMinutes = (int)breakMinutes
                    };
                }
                catch (Exception ex)
                {
                    throw new InvalidOperationException($"Error calculating working hours: {ex.Message}");
                }
            });
        }

        private async Task<bool> IsUserOnLeaveAsync(int userId, DateTime date)
        {
            var leaveApplications = await _leaveApplicationRepository.GetLeaveApplicationsByUserIdAsync(userId);
            
            return leaveApplications.Any(leave => 
                leave.Status == LeaveApplicationStatus.Approved && 
                date.Date >= leave.StartDate.Date && 
                date.Date <= leave.EndDate.Date);
        }
    }
} 