using Backend.Models;
using EF.Core.Repository.Interface.Manager;

namespace Backend.Interface.Manager
{
    public interface IUserManager : ICommonManager<User>
    {
        User GetById(int id);
        User GetByEmail(string email);
        bool EmailExists(string email);
        ICollection<User> GetAllUsers();
    }
}
