using System.Collections.Generic;
using System.Threading.Tasks;
using TimesheetManagement.DAL.Domain;

namespace TimesheetManagement.DAL.Interface
{
    public interface ILeaveApplicationRepository
    {
        Task<IEnumerable<LeaveApplication>> GetAllLeaveApplicationsAsync();
        Task<IEnumerable<LeaveApplication>> GetLeaveApplicationsByUserIdAsync(int userId);
        Task<IEnumerable<LeaveApplication>> GetPendingLeaveApplicationsAsync();
        Task<LeaveApplication?> GetLeaveApplicationByIdAsync(int id);
        Task<LeaveApplication> CreateLeaveApplicationAsync(LeaveApplication leaveApplication);
        Task<LeaveApplication> UpdateLeaveApplicationAsync(LeaveApplication leaveApplication);
        Task<bool> DeleteLeaveApplicationAsync(int id);
        Task<bool> ApproveLeaveApplicationAsync(int id, LeaveApplicationStatus status, string? adminComments, int approvedByUserId);
        Task<IEnumerable<LeaveApplication>> GetLeaveApplicationsByStatusAsync(LeaveApplicationStatus status);
        Task<IEnumerable<LeaveApplication>> GetLeaveApplicationsByDateRangeAsync(DateTime startDate, DateTime endDate);
        Task<bool> HasOverlappingLeaveAsync(int userId, DateTime startDate, DateTime endDate, int? excludeApplicationId = null);
        Task<int> GetApprovedLeaveDaysInYearAsync(int userId, int leaveId, int year);
    }
}
