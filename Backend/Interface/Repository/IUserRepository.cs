using Backend.Models;
using EF.Core.Repository.Interface.Repository;

namespace Backend.Interface.Repository
{
    public interface IUserRepository: ICommonRepository<User>
    {
    }
}
