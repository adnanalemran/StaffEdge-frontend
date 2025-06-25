using Backend.Context;
using Backend.Interface.Manager;
using Backend.Models;
using Backend.Repository;
using EF.Core.Repository.Interface.Repository;
using EF.Core.Repository.Manager;

namespace Backend.Manager
{
    public class UserManager : CommonManager<User>, IUserManager
    {
        public UserManager(ApplicationDBContext dBContext) : base(new UserRepository(dBContext) )
        {
        }

     
        public User GetById(int Id)
        {
            return GetFirstOrDefault(x => x.Id == Id);
        }
    }
}
