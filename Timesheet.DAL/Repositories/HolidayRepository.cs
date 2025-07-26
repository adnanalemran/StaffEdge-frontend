using Microsoft.EntityFrameworkCore;
using TimesheetManagement.DAL.Interface;
using TimesheetManagement.DAL.Domain;
using TimesheetManagement.DAL.Domain.Context;

namespace TimesheetManagement.DAL.Repositories
{
    public class HolidayRepository : IHolidayRepository
    {
        private readonly ApplicationDBContext _context;

        public HolidayRepository(ApplicationDBContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Holiday>> GetAllHolidaysAsync()
        {
            return await _context.Holidays
                .OrderBy(h => h.Date)
                .ToListAsync();
        }

        public async Task<IEnumerable<Holiday>> GetActiveHolidaysAsync()
        {
            return await _context.Holidays
                .Where(h => h.IsActive)
                .OrderBy(h => h.Date)
                .ToListAsync();
        }

        public async Task<Holiday?> GetHolidayByIdAsync(int id)
        {
            return await _context.Holidays
                .FirstOrDefaultAsync(h => h.Id == id);
        }

        public async Task<IEnumerable<Holiday>> GetHolidaysByDateRangeAsync(DateTime startDate, DateTime endDate)
        {
            return await _context.Holidays
                .Where(h => h.Date >= startDate && h.Date <= endDate)
                .OrderBy(h => h.Date)
                .ToListAsync();
        }

        public async Task<IEnumerable<Holiday>> GetHolidaysByTypeAsync(string type)
        {
            return await _context.Holidays
                .Where(h => h.Type == type)
                .OrderBy(h => h.Date)
                .ToListAsync();
        }

        public async Task<Holiday> CreateHolidayAsync(Holiday holiday)
        {
            holiday.CreatedDate = DateTime.UtcNow;
            holiday.LastUpdated = DateTime.UtcNow;

            _context.Holidays.Add(holiday);
            await _context.SaveChangesAsync();
            return holiday;
        }

        public async Task<Holiday> UpdateHolidayAsync(Holiday holiday)
        {
            var existingHoliday = await _context.Holidays.FindAsync(holiday.Id);
            if (existingHoliday == null)
                throw new ArgumentException("Holiday not found");

            existingHoliday.Name = holiday.Name;
            existingHoliday.Date = holiday.Date;
            existingHoliday.Description = holiday.Description;
            existingHoliday.IsActive = holiday.IsActive;
            existingHoliday.IsRecurring = holiday.IsRecurring;
            existingHoliday.Type = holiday.Type;
            existingHoliday.LastUpdated = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return existingHoliday;
        }

        public async Task<bool> DeleteHolidayAsync(int id)
        {
            var holiday = await _context.Holidays.FindAsync(id);
            if (holiday == null)
                return false;

            _context.Holidays.Remove(holiday);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> ToggleHolidayStatusAsync(int id, bool isActive)
        {
            var holiday = await _context.Holidays.FindAsync(id);
            if (holiday == null)
                return false;

            holiday.IsActive = isActive;
            holiday.LastUpdated = DateTime.UtcNow;
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> HolidayExistsAsync(DateTime date, string name)
        {
            return await _context.Holidays
                .AnyAsync(h => h.Date.Date == date.Date || h.Name.ToLower() == name.ToLower());
        }
    }
}
