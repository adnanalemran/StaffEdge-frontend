using System.Collections.Generic;
using System.Threading.Tasks;
using Timesheet.DTO;
using TimesheetManagement.DAL.Domain;

namespace TimesheetManagement.BLL.Interface
{
    public interface ILeaveApplicationService
    {
        Task<IEnumerable<LeaveApplicationResponseDto>> GetAllLeaveApplicationsAsync();
        Task<IEnumerable<LeaveApplicationResponseDto>> GetLeaveApplicationsByUserIdAsync(int userId);
        Task<IEnumerable<LeaveApplicationResponseDto>> GetPendingLeaveApplicationsAsync();
        Task<LeaveApplicationResponseDto?> GetLeaveApplicationByIdAsync(int id);
        Task<LeaveApplicationResponseDto> CreateLeaveApplicationAsync(int userId, CreateLeaveApplicationDto dto);
        Task<LeaveApplicationResponseDto> UpdateLeaveApplicationAsync(int id, int userId, UpdateLeaveApplicationDto dto);
        Task<bool> DeleteLeaveApplicationAsync(int id, int userId);
        Task<LeaveApplicationStatusDto> ApproveLeaveApplicationAsync(int id, int approvedByUserId, ApproveLeaveApplicationDto dto);
        Task<IEnumerable<LeaveApplicationResponseDto>> GetLeaveApplicationsByStatusAsync(LeaveApplicationStatus status);
        Task<IEnumerable<LeaveApplicationResponseDto>> GetLeaveApplicationsByDateRangeAsync(DateTime startDate, DateTime endDate);
        Task<int> GetRemainingLeaveDaysAsync(int userId, int leaveId, int year);
        Task<bool> CanApplyForLeaveAsync(int userId, int leaveId, DateTime startDate, DateTime endDate, int? excludeApplicationId = null);
    }
}
