
using EF.Core.Repository.Repository;
using TimesheetManagement.DAL.Domain.Context;
using TimesheetManagement.DAL.Interface;

namespace TimesheetManagement.DAL.Domain
{
    public class UserRepository : CommonRepository<User>, IUserRepository
    {
        public UserRepository(ApplicationDBContext dbContext) : base(dbContext)
        {
        }
    }
}
