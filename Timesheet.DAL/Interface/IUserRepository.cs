
using EF.Core.Repository.Interface.Repository;
using TimesheetManagement.DAL.Domain;

namespace TimesheetManagement.DAL.Interface
{
    public interface IUserRepository: ICommonRepository<User>
    {
    }
}
