using Timesheet.DTO;
using TimesheetManagement.DAL.Domain;

namespace TimesheetManagement.BLL.Interface
{
    public interface IWorkingDayService
    {
        Task<IEnumerable<WorkingDay>> GetAllAsync();
        Task<WorkingDay?> GetByIdAsync(int id);
        Task<WorkingDay?> GetByDayOfWeekAsync(string dayOfWeek);
        Task<WorkingDay> CreateAsync(WorkingDayDto dto);
        Task<WorkingDay?> UpdateAsync(int id, WorkingDayDto dto);
        Task<bool> DeleteAsync(int id);
        Task<WorkingDayResponseDto> GetWorkingDaysAsync();
        Task<bool> UpdateWorkingDaysAsync(UpdateWorkingDaysDto dto);
        Task<bool> InitializeDefaultWorkingDaysAsync();
    }
}
