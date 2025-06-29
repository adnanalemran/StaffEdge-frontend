using Backend.Models;
using EF.Core.Repository.Interface.Repository;

namespace Backend.Interface.Repository
{
    public interface ITimesheetRepository : ICommonRepository<Timesheet>
    {
    }
} 