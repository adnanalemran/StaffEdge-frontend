
using EF.Core.Repository.Repository;
using TimesheetManagement.DAL.Domain.Context;
using TimesheetManagement.DAL.Interface;
using Microsoft.EntityFrameworkCore;

namespace TimesheetManagement.DAL.Domain
{
    public class TimesheetRepository : CommonRepository<Timesheet>, ITimesheetRepository
    {
        private readonly ApplicationDBContext _context;
        public TimesheetRepository(ApplicationDBContext context) : base(context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Timesheet>> GetByUserIdAsync(int userId)
        {
            return await _context.Timesheets.Where(t => t.UserId == userId).ToListAsync();
        }

        public async Task<IEnumerable<Timesheet>> GetByDateRangeAsync(int userId, DateTime start, DateTime end)
        {
            return await _context.Timesheets
                .Where(t => t.UserId == userId && t.Date >= start && t.Date <= end)
                .ToListAsync();
        }
        public async Task<IEnumerable<Timesheet>> GetByUserIdAndDateAsync(int userId, DateTime date)
        {
            return await _context.Timesheets
                .Where(t => t.UserId == userId && t.Date.Date == date.Date)
                .ToListAsync();
        }
         

    }
} 