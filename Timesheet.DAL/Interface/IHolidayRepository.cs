using TimesheetManagement.DAL.Domain;

namespace TimesheetManagement.DAL.Interface
{
    public interface IHolidayRepository
    {
        Task<IEnumerable<Holiday>> GetAllHolidaysAsync();
        Task<IEnumerable<Holiday>> GetActiveHolidaysAsync();
        Task<Holiday?> GetHolidayByIdAsync(int id);
        Task<IEnumerable<Holiday>> GetHolidaysByDateRangeAsync(DateTime startDate, DateTime endDate);
        Task<IEnumerable<Holiday>> GetHolidaysByTypeAsync(string type);
        Task<Holiday> CreateHolidayAsync(Holiday holiday);
        Task<Holiday> UpdateHolidayAsync(Holiday holiday);
        Task<bool> DeleteHolidayAsync(int id);
        Task<bool> ToggleHolidayStatusAsync(int id, bool isActive);
        Task<bool> HolidayExistsAsync(DateTime date, string name);
    }
}
