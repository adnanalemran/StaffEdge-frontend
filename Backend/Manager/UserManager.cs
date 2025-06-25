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
        public UserManager(ApplicationDBContext _dBContext) : base(new UserRepository(_dBContext) )
        {
        }

     
        public User GetById(int Id)
        {
            return GetFirstOrDefault(x => x.Id == Id);
        }
        public ICollection<User> GetAllUsers()
        {
            return GetAll().ToList();
        }

    }
}
