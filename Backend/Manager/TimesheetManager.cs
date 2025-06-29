using Backend.Interface.Manager;
using Backend.Interface.Repository;
using Backend.Models;
using EF.Core.Repository.Manager;

namespace Backend.Manager
{
    public class TimesheetManager : CommonManager<Timesheet>, ITimesheetManager
    {
        public TimesheetManager(ITimesheetRepository timesheetRepository) : base(timesheetRepository)
        {
        }

        public Timesheet GetById(int id)
        {
            return GetFirstOrDefault(x => x.Id == id);
        }

        public IEnumerable<Timesheet> GetByUserId(int userId)
        {
            return Get(x => x.UserId == userId);
        }

        public IEnumerable<Timesheet> GetByDateRange(int userId, DateTime startDate, DateTime endDate)
        {
            return Get(x => x.UserId == userId && x.Date >= startDate && x.Date <= endDate);
        }

        public IEnumerable<Timesheet> GetByCategory(int userId, Category category)
        {
            return Get(x => x.UserId == userId && x.Category == category);
        }
    }
} 