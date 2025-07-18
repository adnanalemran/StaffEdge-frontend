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
        public TimesheetService(ITimesheetRepository timesheetRepository) : base(timesheetRepository)
        {
            _timesheetRepository = timesheetRepository;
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

        public async Task<(bool Success, string? Error, TimesheetManagement.DAL.Domain.Timesheet? Result)> CreateTimesheetAsync(Timesheet.DTO.TimesheetDto dto, ClaimsPrincipal user)
        {
            var userIdClaim = user.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
                return (false, "Invalid user token", null);

            // Handle Absent category logic
            if (dto.Category == Category.Absent)
            {
                dto.WorkingHours = 0;
                if (string.IsNullOrWhiteSpace(dto.Task))
                    dto.Task = "Absent";
            }

            // Map DTO to entity
            var timesheet = new TimesheetManagement.DAL.Domain.Timesheet
            {
                Date = dto.Date,
                WorkingHours = dto.WorkingHours,
                Task = dto.Task,
                Comment = dto.Comment,
                Category = dto.Category,
                UserId = userId,
                CreatedDate = DateTime.Now
            };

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

            // Handle Absent category logic
            if (dto.Category == Category.Absent)
            {
                dto.WorkingHours = 0;
                if (string.IsNullOrWhiteSpace(dto.Task))
                    dto.Task = "Absent";
            }

            // Update the existing timesheet
            existingTimesheet.Date = dto.Date;
            existingTimesheet.WorkingHours = dto.WorkingHours;
            existingTimesheet.Task = dto.Task;
            existingTimesheet.Comment = dto.Comment;
            existingTimesheet.Category = dto.Category;
            existingTimesheet.UpdatedDate = DateTime.Now;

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
    }
} 