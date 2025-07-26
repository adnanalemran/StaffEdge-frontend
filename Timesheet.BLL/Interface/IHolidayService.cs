using Timesheet.DTO;

namespace TimesheetManagement.BLL.Interface
{
    public interface IHolidayService
    {
        Task<IEnumerable<HolidayDto>> GetAllHolidaysAsync();
        Task<IEnumerable<HolidayDto>> GetActiveHolidaysAsync();
        Task<HolidayDto?> GetHolidayByIdAsync(int id);
        Task<IEnumerable<HolidayDto>> GetHolidaysByDateRangeAsync(DateTime startDate, DateTime endDate);
        Task<IEnumerable<HolidayDto>> GetHolidaysByTypeAsync(string type);
        Task<HolidayDto> CreateHolidayAsync(CreateHolidayDto createHolidayDto);
        Task<HolidayDto> UpdateHolidayAsync(int id, UpdateHolidayDto updateHolidayDto);
        Task<bool> DeleteHolidayAsync(int id);
        Task<bool> ToggleHolidayStatusAsync(int id, bool isActive);
        Task<bool> HolidayExistsAsync(DateTime date, string name);
    }
}
