
using EF.Core.Repository.Interface.Repository;
using TimesheetManagement.DAL.Domain;

namespace TimesheetManagement.DAL.Interface
{
    public interface ITimesheetRepository : ICommonRepository<Timesheet>
    {
        Task<IEnumerable<Timesheet>> GetByUserIdAsync(int userId);
        Task<IEnumerable<Timesheet>> GetByDateRangeAsync(int userId, DateTime start, DateTime end);
        Task<IEnumerable<Timesheet>> GetByUserIdAndDateAsync(int userId, DateTime date);
        // Add more as needed
    }
} 