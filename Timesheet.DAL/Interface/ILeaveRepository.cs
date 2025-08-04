using TimesheetManagement.DAL.Domain;

namespace TimesheetManagement.DAL.Interface
{
    public interface ILeaveRepository
    {
        Task<IEnumerable<Leave>> GetAllLeavesAsync();
        Task<IEnumerable<Leave>> GetActiveLeavesAsync();
        Task<Leave?> GetLeaveByIdAsync(int id);
        Task<Leave> CreateLeaveAsync(Leave leave);
        Task<Leave> UpdateLeaveAsync(Leave leave);
        Task<bool> DeleteLeaveAsync(int id);
        Task<bool> ToggleLeaveStatusAsync(int id, bool isActive);
        Task<bool> LeaveExistsAsync(string name);
    }
}
