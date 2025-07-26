using EF.Core.Repository.Interface.Repository;
using TimesheetManagement.DAL.Domain;

namespace TimesheetManagement.DAL.Interface
{
    public interface IWorkingDayRepository : ICommonRepository<WorkingDay>
    {
        Task<WorkingDay?> GetByDayOfWeekAsync(string dayOfWeek);
        Task<IEnumerable<WorkingDay>> GetWorkingDaysAsync();
        Task UpdateWorkingDaysAsync(List<string> workingDays);
    }
}
