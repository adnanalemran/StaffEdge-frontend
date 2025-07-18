
using EF.Core.Repository.Interface.Manager;
using TimesheetManagement.DAL.Domain;

namespace TimesheetManagement.BLL.Interface.Manager
{
    public interface IUserManager : ICommonManager<User>
    {
        User GetById(int id);
        User GetByEmail(string email);
        bool EmailExists(string email);
        ICollection<User> GetAllUsers();
    }
}
