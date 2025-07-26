using Timesheet.DTO;
using TimesheetManagement.DAL.Domain;

namespace TimesheetManagement.BLL.Interface
{
    public interface IRoleManagementService
    {
        Task<List<UserWithRoleDetailsDto>> GetAllUsersWithRolesAsync();
        Task<UserWithRoleDetailsDto?> GetUserByIdAsync(int userId);
        Task<RoleChangeResponseDto> ChangeUserRoleAsync(ChangeUserRoleDto request);
        Task<RoleChangeResponseDto> BulkChangeUserRolesAsync(BulkRoleChangeDto request);
        Task<List<UserRoleDto>> GetUsersByRoleAsync(Role role);
        Task<Dictionary<string, int>> GetRoleStatisticsAsync();
        Task<List<RoleDto>> GetAvailableRolesAsync();
        Task<List<UserWithRoleDetailsDto>> SearchUsersAsync(string searchTerm);
        Task<bool> ValidateRoleChangePermissionAsync(int adminUserId, Role targetRole);
    }
}
