using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using EF.Core.Repository.Manager;
using TimesheetManagement.DAL.Domain;
using TimesheetManagement.DAL.Interface;
using TimesheetManagement.BLL.Interface;
using Timesheet.DTO;
using System.Security.Cryptography;
using TimesheetManagement.Common;

namespace TimesheetManagement.BLL.Services
{
    public class UserService : CommonManager<User>, IUserService
    {
        private readonly IUserRepository _userRepository;
        public UserService(IUserRepository userRepository) : base(userRepository)
        {
            _userRepository = userRepository;
        }

        public async Task<User?> GetByIdAsync(int id)
        {
            return await Task.FromResult(GetFirstOrDefault(x => x.Id == id));
        }

        public async Task<User?> GetByEmailAsync(string email)
        {
            return await _userRepository.GetByEmailAsync(email);
        }

        public async Task<bool> EmailExistsAsync(string email)
        {
            return await _userRepository.EmailExistsAsync(email);
        }

        public async Task<ICollection<User>> GetAllUsersAsync()
        {
            return await _userRepository.GetAllUsersAsync();
        }

        public async Task<(bool Success, string? Error, User? Result)> RegisterUserAsync(RegisterUserDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Password))
                return (false, "Password is required", null);
            if (await EmailExistsAsync(dto.Email))
                return (false, "Email already exists", null);
            var user = new User
            {
                Email = dto.Email,
                Password = HashPassword(dto.Password),
                Name = dto.Name,
                PhotoURL = dto.PhotoURL,
                Gender = dto.Gender,
                Bio = dto.Bio
            };
            await AddAsync(user);
            return (true, null, user);
        }

        public async Task<(bool Success, string? Error, User? Result, string? Token)> LoginUserAsync(LoginUserDto dto, JwtSettings jwtSettings)
        {
            var user = await GetByEmailAsync(dto.Email);
            if (user == null || !VerifyPassword(dto.Password, user.Password))
                return (false, "Invalid email or password", null, null);
            var token = JwtTokenHelper.GenerateToken(user, jwtSettings);
            return (true, null, user, token);
        }

        public async Task<(bool Success, string? Error, User? Result)> UpdateUserAsync(int id, RegisterUserDto dto)
        {
            var existingUser = await GetByIdAsync(id);
            if (existingUser == null)
                return (false, "User not found", null);
            if (dto.Email != existingUser.Email && await EmailExistsAsync(dto.Email))
                return (false, "Email already exists", null);
            existingUser.Email = dto.Email;
            existingUser.Name = dto.Name;
            existingUser.PhotoURL = dto.PhotoURL;
            existingUser.Gender = dto.Gender;
            existingUser.Bio = dto.Bio;
            if (!string.IsNullOrEmpty(dto.Password))
                existingUser.Password = HashPassword(dto.Password);
            await UpdateAsync(existingUser);
            return (true, null, existingUser);
        }

        public async Task<(bool Success, string? Error)> DeleteUserAsync(int id)
        {
            var user = await GetByIdAsync(id);
            if (user == null)
                return (false, "User not found");
            await DeleteAsync(user);
            return (true, null);
        }

        private static string HashPassword(string password)
        {
            using var sha = SHA256.Create();
            var bytes = Encoding.UTF8.GetBytes(password);
            var hash = sha.ComputeHash(bytes);
            return Convert.ToBase64String(hash);
        }

        private static bool VerifyPassword(string password, string hashedPassword)
        {
            return HashPassword(password) == hashedPassword;
        }
    }
}
