
using EF.Core.Repository.Repository;
using TimesheetManagement.DAL.Domain.Context;
using TimesheetManagement.DAL.Interface;

namespace TimesheetManagement.DAL.Domain
{
    public class TimesheetRepository : CommonRepository<Timesheet>, ITimesheetRepository
    {
        public TimesheetRepository(ApplicationDBContext context) : base(context)
        {
        }
    }
} 