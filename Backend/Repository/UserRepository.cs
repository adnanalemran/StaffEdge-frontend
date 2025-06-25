using Backend.Interface.Repository;
using Backend.Models;
using EF.Core.Repository.Repository;
using Microsoft.EntityFrameworkCore;

namespace Backend.Repository
{
    public class UserRepository : CommonRepository<User>, IUserRepository
    {
        public UserRepository(DbContext dbContext) : base(dbContext)
        {
        }
    }
}
