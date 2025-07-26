using Microsoft.EntityFrameworkCore;
using TimesheetManagement.DAL.Domain.Context;
using TimesheetManagement.DAL.Domain;
using TimesheetManagement.DAL.Interface;

namespace TimesheetManagement.DAL.Repositories
{
    public class RoleManagementRepository : IRoleManagementRepository
    {
        private readonly ApplicationDBContext _context;

        public RoleManagementRepository(ApplicationDBContext context)
        {
            _context = context;
        }

        public async Task<List<User>> GetAllUsersWithRolesAsync()
        {
            return await _context.Users
                .OrderBy(u => u.Name)
                .ToListAsync();
        }

        public async Task<User?> GetUserByIdAsync(int userId)
        {
            return await _context.Users
                .FirstOrDefaultAsync(u => u.Id == userId);
        }

        public async Task<bool> ChangeUserRoleAsync(int userId, Role newRole)
        {
            try
            {
                var user = await _context.Users.FindAsync(userId);
                if (user == null)
                    return false;

                user.UserRole = newRole;
                await _context.SaveChangesAsync();
                return true;
            }
            catch
            {
                return false;
            }
        }

        public async Task<bool> BulkChangeUserRolesAsync(List<int> userIds, Role newRole)
        {
            try
            {
                var users = await _context.Users
                    .Where(u => userIds.Contains(u.Id))
                    .ToListAsync();

                foreach (var user in users)
                {
                    user.UserRole = newRole;
                }

                await _context.SaveChangesAsync();
                return true;
            }
            catch
            {
                return false;
            }
        }

        public async Task<List<User>> GetUsersByRoleAsync(Role role)
        {
            return await _context.Users
                .Where(u => u.UserRole == role)
                .OrderBy(u => u.Name)
                .ToListAsync();
        }

        public async Task<Dictionary<Role, int>> GetRoleCountsAsync()
        {
            var roleCounts = new Dictionary<Role, int>();
            
            foreach (Role role in Enum.GetValues<Role>())
            {
                var count = await _context.Users
                    .CountAsync(u => u.UserRole == role);
                roleCounts[role] = count;
            }

            return roleCounts;
        }

        public async Task<bool> ValidateRoleChangePermissionAsync(int adminUserId, Role targetRole)
        {
            var admin = await _context.Users.FindAsync(adminUserId);
            if (admin == null || admin.UserRole != Role.Admin)
                return false;

            // Admins can change any role
            return true;
        }

        public async Task<List<User>> SearchUsersAsync(string searchTerm)
        {
            if (string.IsNullOrEmpty(searchTerm))
                return await GetAllUsersWithRolesAsync();

            return await _context.Users
                .Where(u => u.Name!.Contains(searchTerm) || 
                           u.Email.Contains(searchTerm))
                .OrderBy(u => u.Name)
                .ToListAsync();
        }
    }
}
