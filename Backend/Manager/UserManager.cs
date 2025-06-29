using Backend.Interface.Manager;
using Backend.Interface.Repository;
using Backend.Models;
using EF.Core.Repository.Manager;

namespace Backend.Manager
{
    public class UserManager : CommonManager<User>, IUserManager
    {
        public UserManager(IUserRepository userRepository) : base(userRepository)
        {
        }

        public User GetById(int Id)
        {
            return GetFirstOrDefault(x => x.Id == Id);
        }
        
        public User GetByEmail(string email)
        {
            return GetFirstOrDefault(x => x.Email == email);
        }
        
        public bool EmailExists(string email)
        {
            return Get(x => x.Email == email).Any();
        }
        
        public ICollection<User> GetAllUsers()
        {
            return GetAll().ToList();
        }
    }
}
