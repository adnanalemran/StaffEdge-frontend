using Timesheet.DTO;

namespace TimesheetManagement.BLL.Interface
{
    public interface ILeaveService
    {
        Task<IEnumerable<LeaveDto>> GetAllLeavesAsync();
        Task<IEnumerable<LeaveDto>> GetActiveLeavesAsync();
        Task<LeaveDto?> GetLeaveByIdAsync(int id);
        Task<LeaveDto> CreateLeaveAsync(CreateLeaveDto createLeaveDto);
        Task<LeaveDto> UpdateLeaveAsync(int id, UpdateLeaveDto updateLeaveDto);
        Task<bool> DeleteLeaveAsync(int id);
        Task<bool> ToggleLeaveStatusAsync(int id, bool isActive);
        Task<bool> LeaveExistsAsync(string name);
    }
}
