using Microsoft.EntityFrameworkCore;
using EF.Core.Repository.Repository;
using TimesheetManagement.DAL.Domain.Context;
using TimesheetManagement.DAL.Domain;
using TimesheetManagement.DAL.Interface;

namespace TimesheetManagement.DAL.Repositories
{
    public class WorkingDayRepository : CommonRepository<WorkingDay>, IWorkingDayRepository
    {
        private readonly ApplicationDBContext _context;

        public WorkingDayRepository(ApplicationDBContext context) : base(context)
        {
            _context = context;
        }

        public async Task<WorkingDay?> GetByDayOfWeekAsync(string dayOfWeek)
        {
            return await _context.WorkingDays.FirstOrDefaultAsync(x => x.DayOfWeek == dayOfWeek);
        }

        public async Task<IEnumerable<WorkingDay>> GetWorkingDaysAsync()
        {
            return await _context.WorkingDays
                .Where(x => x.IsWorkingDay)
                .OrderBy(x => GetDayOrder(x.DayOfWeek))
                .ToListAsync();
        }

        public async Task UpdateWorkingDaysAsync(List<string> workingDays)
        {
            var allDays = new List<string> { "Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat" };
            
            foreach (var day in allDays)
            {
                var existingDay = await GetByDayOfWeekAsync(day);
                var isWorkingDay = workingDays.Contains(day);
                
                if (existingDay == null)
                {
                    // Create new working day entry
                    var newWorkingDay = new WorkingDay
                    {
                        DayOfWeek = day,
                        IsWorkingDay = isWorkingDay,
                        CreatedAt = DateTime.UtcNow,
                        UpdatedAt = DateTime.UtcNow
                    };
                    await AddAsync(newWorkingDay);
                }
                else
                {
                    // Update existing entry
                    existingDay.IsWorkingDay = isWorkingDay;
                    existingDay.UpdatedAt = DateTime.UtcNow;
                    await UpdateAsync(existingDay);
                }
            }
        }

        private static int GetDayOrder(string dayOfWeek)
        {
            return dayOfWeek switch
            {
                "Sun" => 0,
                "Mon" => 1,
                "Tue" => 2,
                "Wed" => 3,
                "Thu" => 4,
                "Fri" => 5,
                "Sat" => 6,
                _ => 7
            };
        }
    }
}
