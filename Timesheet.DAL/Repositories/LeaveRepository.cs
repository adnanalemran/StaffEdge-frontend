using Microsoft.EntityFrameworkCore;
using TimesheetManagement.DAL.Domain;
using TimesheetManagement.DAL.Domain.Context;
using TimesheetManagement.DAL.Interface;

namespace TimesheetManagement.DAL.Repositories
{
    public class LeaveRepository : ILeaveRepository
    {
        private readonly ApplicationDBContext _context;

        public LeaveRepository(ApplicationDBContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Leave>> GetAllLeavesAsync()
        {
            return await _context.Leaves
                .OrderBy(l => l.Name)
                .ToListAsync();
        }

        public async Task<IEnumerable<Leave>> GetActiveLeavesAsync()
        {
            return await _context.Leaves
                .Where(l => l.IsActive)
                .OrderBy(l => l.Name)
                .ToListAsync();
        }

        public async Task<Leave?> GetLeaveByIdAsync(int id)
        {
            return await _context.Leaves
                .FirstOrDefaultAsync(l => l.Id == id);
        }

        public async Task<Leave> CreateLeaveAsync(Leave leave)
        {
            leave.CreatedDate = DateTime.UtcNow;
            leave.LastUpdated = DateTime.UtcNow;
            
            _context.Leaves.Add(leave);
            await _context.SaveChangesAsync();
            return leave;
        }

        public async Task<Leave> UpdateLeaveAsync(Leave leave)
        {
            leave.LastUpdated = DateTime.UtcNow;
            
            _context.Leaves.Update(leave);
            await _context.SaveChangesAsync();
            return leave;
        }

        public async Task<bool> DeleteLeaveAsync(int id)
        {
            var leave = await _context.Leaves.FindAsync(id);
            if (leave == null)
            {
                return false;
            }

            _context.Leaves.Remove(leave);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> ToggleLeaveStatusAsync(int id, bool isActive)
        {
            var leave = await _context.Leaves.FindAsync(id);
            if (leave == null)
            {
                return false;
            }

            leave.IsActive = isActive;
            leave.LastUpdated = DateTime.UtcNow;
            
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> LeaveExistsAsync(string name)
        {
            return await _context.Leaves
                .AnyAsync(l => l.Name.ToLower() == name.ToLower());
        }
    }
}
