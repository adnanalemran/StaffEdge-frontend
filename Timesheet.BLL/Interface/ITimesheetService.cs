using EF.Core.Repository.Interface.Manager;
using TimesheetManagement.DAL.Domain;
using Timesheet.DTO;
using System.Security.Claims;

namespace TimesheetManagement.BLL.Interface
{
    public interface ITimesheetService : ICommonManager<TimesheetManagement.DAL.Domain.Timesheet>
    {
        Task<TimesheetManagement.DAL.Domain.Timesheet?> GetByIdAsync(int id);
        Task<IEnumerable<TimesheetManagement.DAL.Domain.Timesheet>> GetByUserIdAsync(int userId);
        Task<IEnumerable<TimesheetManagement.DAL.Domain.Timesheet>> GetByDateRangeAsync(int userId, DateTime startDate, DateTime endDate);
        Task<IEnumerable<TimesheetManagement.DAL.Domain.Timesheet>> GetByCategoryAsync(int userId, Category category);

        Task<(bool Success, string? Error, TimesheetManagement.DAL.Domain.Timesheet? Result)> CreateTimesheetAsync(TimesheetDto dto, ClaimsPrincipal user);
        Task<(bool Success, string? Error, TimesheetManagement.DAL.Domain.Timesheet? Result)> UpdateTimesheetAsync(int id, TimesheetDto dto, ClaimsPrincipal user);
        Task<(bool Success, string? Error)> DeleteTimesheetAsync(int id, ClaimsPrincipal user);
    }
} 