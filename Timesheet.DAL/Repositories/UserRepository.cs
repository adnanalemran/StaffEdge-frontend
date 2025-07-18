
using EF.Core.Repository.Repository;
using TimesheetManagement.DAL.Domain.Context;
using TimesheetManagement.DAL.Interface;
using Microsoft.EntityFrameworkCore;

namespace TimesheetManagement.DAL.Domain
{
    public class UserRepository : CommonRepository<User>, IUserRepository
    {
        private readonly ApplicationDBContext _context;
        public UserRepository(ApplicationDBContext dbContext) : base(dbContext)
        {
            _context = dbContext;
        }

        public async Task<User?> GetByEmailAsync(string email)
        {
            return await _context.Users.FirstOrDefaultAsync(x => x.Email == email);
        }

        public async Task<bool> EmailExistsAsync(string email)
        {
            return await _context.Users.AnyAsync(x => x.Email == email);
        }

        public async Task<ICollection<User>> GetAllUsersAsync()
        {
            return await _context.Users.ToListAsync();
        }
    }
}
