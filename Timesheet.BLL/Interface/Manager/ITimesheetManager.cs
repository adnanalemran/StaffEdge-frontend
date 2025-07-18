 
using EF.Core.Repository.Interface.Manager;
using TimesheetManagement.DAL.Domain;

namespace TimesheetManagement.BLL.Interface.Manager
{
    public interface ITimesheetManager : ICommonManager<Timesheet>
    {
        Timesheet GetById(int id);
        IEnumerable<Timesheet> GetByUserId(int userId);
        IEnumerable<Timesheet> GetByDateRange(int userId, DateTime startDate, DateTime endDate);
        IEnumerable<Timesheet> GetByCategory(int userId, Category category);
    }
} 