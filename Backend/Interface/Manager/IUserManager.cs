using Backend.Models;
using EF.Core.Repository.Interface.Manager;

namespace Backend.Interface.Manager
{
    public interface IUserManager:ICommonManager<User>
    {
        User GetById(int id);
    }
}
