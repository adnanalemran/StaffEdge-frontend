
using EF.Core.Repository.Interface.Repository;
using TimesheetManagement.DAL.Domain;

namespace TimesheetManagement.DAL.Interface
{
    public interface ITimesheetRepository : ICommonRepository<Timesheet>
    {
    }
} 