using EF.Core.Repository.Interface.Manager;
using TimesheetManagement.DAL.Domain;
using Timesheet.DTO;
using System.Security.Claims;

namespace TimesheetManagement.BLL.Interface
{
    public interface IUserService : ICommonManager<User>
    {
        Task<User?> GetByIdAsync(int id);
        Task<User?> GetByEmailAsync(string email);
        Task<bool> EmailExistsAsync(string email);
        Task<ICollection<User>> GetAllUsersAsync();

        Task<(bool Success, string? Error, User? Result)> RegisterUserAsync(RegisterUserDto dto);
        Task<(bool Success, string? Error, User? Result, string? Token)> LoginUserAsync(LoginUserDto dto, JwtSettings jwtSettings);
        Task<(bool Success, string? Error, User? Result)> UpdateUserAsync(int id, UpdateUserDto dto);
        Task<(bool Success, string? Error, User? Result)> UpdateUserAsync(int id, RegisterUserDto dto);
        Task<(bool Success, string? Error)> DeleteUserAsync(int id);
    }
} 