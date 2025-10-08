using EF.Core.Repository.Interface.Manager;
using System.Security.Claims;
using Timesheet.DTO;
using TimesheetManagement.BLL.dto;
using TimesheetManagement.DAL.Domain;

namespace TimesheetManagement.BLL.Interface
{
    public interface ITimesheetService : ICommonManager<TimesheetManagement.DAL.Domain.Timesheet>
    {
        // Basic operations
        Task<TimesheetManagement.DAL.Domain.Timesheet?> GetByIdAsync(int id);
        Task<IEnumerable<TimesheetManagement.DAL.Domain.Timesheet>> GetByUserIdAsync(int userId);
        Task<IEnumerable<TimesheetManagement.DAL.Domain.Timesheet>> GetByDateRangeAsync(int userId, DateTime startDate, DateTime endDate);
        Task<IEnumerable<TimesheetManagement.DAL.Domain.Timesheet>> GetByCategoryAsync(int userId, Category category);
        Task<IEnumerable<TimesheetManagement.DAL.Domain.Timesheet>> GetByStatusAsync(TimesheetStatus status);

        // CRUD operations
        Task<(bool Success, string? Error, CreateTimesheetRes Result)> CreateTimesheetAsync(TimesheetDto dto, ClaimsPrincipal user);
        Task<(bool Success, string? Error, TimesheetManagement.DAL.Domain.Timesheet? Result)> UpdateTimesheetAsync(int id, TimesheetDto dto, ClaimsPrincipal user);
        Task<(bool Success, string? Error)> DeleteTimesheetAsync(int id, ClaimsPrincipal user);
        
        // Enhanced features
        Task<bool> IsWeekendAsync(DateTime date);
        Task<(bool IsHoliday, string? HolidayName)> IsHolidayAsync(DateTime date);
        
        // Approval workflow
        Task<(bool Success, string? Error)> ApproveTimesheetAsync(int timesheetId, int approverId, string? comment = null);
        Task<(bool Success, string? Error)> RejectTimesheetAsync(int timesheetId, int approverId, string? comment = null);
        Task<(bool Success, string? Error)> BulkApproveTimesheetsAsync(List<int> timesheetIds, int approverId, string? comment = null);
        
        // Time calculations
        Task<decimal> CalculateWorkingHoursAsync(DateTime date, TimeOnly? checkIn, TimeOnly? checkOut, TimeOnly? breakStart = null, TimeOnly? breakEnd = null);
        Task<decimal> CalculateOvertimeHoursAsync(decimal workingHours, DateTime date);
        
        // Reporting
        Task<(decimal TotalHours, decimal OvertimeHours)> GetMonthlyHoursAsync(int userId, int year, int month);
        
        // TimeSheet Module specific methods
        Task<IEnumerable<TimesheetManagement.DAL.Domain.Timesheet>> GetCurrentMonthTimesheetsAsync(int userId);
        Task<IEnumerable<TimesheetManagement.DAL.Domain.Timesheet>> GetAllUsersTimesheetsAsync(DateTime startDate, DateTime endDate);
        Task<IEnumerable<TimesheetManagement.DAL.Domain.Timesheet>> GetTimesheetsByMonthAsync(int? userId, int year, int month);
        Task<IEnumerable<TimesheetManagement.DAL.Domain.Timesheet>> GetTimesheetsByDateRangeAsync(int? userId, DateTime startDate, DateTime endDate);
        Task<IEnumerable<TimesheetManagement.DAL.Domain.Timesheet>> GetTimesheetsBySpecificDateAsync(int? userId, DateTime specificDate);
        
        // Additional methods for frontend support
        Task<IEnumerable<TimesheetManagement.DAL.Domain.Timesheet>> GetByDateRangeAllUsersAsync(DateTime startDate, DateTime endDate);
        Task<object> CalculateWorkingHoursWithDetailsAsync(DateTime date, TimeOnly checkIn, TimeOnly checkOut, TimeOnly? breakStart = null, TimeOnly? breakEnd = null);
    }
} 