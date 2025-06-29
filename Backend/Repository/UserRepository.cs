using Backend.Context;
using Backend.Interface.Repository;
using Backend.Models;
using EF.Core.Repository.Repository;

namespace Backend.Repository
{
    public class UserRepository : CommonRepository<User>, IUserRepository
    {
        public UserRepository(ApplicationDBContext dbContext) : base(dbContext)
        {
        }
    }
}
