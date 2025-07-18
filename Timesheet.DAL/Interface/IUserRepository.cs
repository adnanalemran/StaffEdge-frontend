
using EF.Core.Repository.Interface.Repository;
using TimesheetManagement.DAL.Domain;

namespace TimesheetManagement.DAL.Interface
{
    public interface IUserRepository : ICommonRepository<User>
    {
        Task<User?> GetByEmailAsync(string email);
        Task<bool> EmailExistsAsync(string email);
        Task<ICollection<User>> GetAllUsersAsync();
    }
}
