using Backend.Context;
using Backend.Interface.Repository;
using Backend.Models;
using EF.Core.Repository.Repository;

namespace Backend.Repository
{
    public class TimesheetRepository : CommonRepository<Timesheet>, ITimesheetRepository
    {
        public TimesheetRepository(ApplicationDBContext context) : base(context)
        {
        }
    }
} 