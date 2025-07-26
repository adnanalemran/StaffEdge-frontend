using TimesheetManagement.DAL.Domain;

namespace TimesheetManagement.DAL.Interface
{
    public interface IRoleManagementRepository
    {
        Task<List<User>> GetAllUsersWithRolesAsync();
        Task<User?> GetUserByIdAsync(int userId);
        Task<bool> ChangeUserRoleAsync(int userId, Role newRole);
        Task<bool> BulkChangeUserRolesAsync(List<int> userIds, Role newRole);
        Task<List<User>> GetUsersByRoleAsync(Role role);
        Task<Dictionary<Role, int>> GetRoleCountsAsync();
        Task<bool> ValidateRoleChangePermissionAsync(int adminUserId, Role targetRole);
        Task<List<User>> SearchUsersAsync(string searchTerm);
    }
}
