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
                // === Authentication ===
                Email = dto.Email,
                Password = HashPassword(dto.Password),
                
                // === Basic Profile ===
                Name = dto.Name,
                PhotoURL = dto.PhotoURL,
                Gender = dto.Gender,
                Bio = dto.Bio,
                
                // === Extended Personal Information ===
                DateOfBirth = dto.DateOfBirth,
                PhoneNumber = dto.PhoneNumber,
                AlternatePhone = dto.AlternatePhone,
                Address = dto.Address,
                Nationality = dto.Nationality,
                NIDOrPassport = dto.NIDOrPassport,
                MaritalStatus = dto.MaritalStatus,
                BloodGroup = dto.BloodGroup,

                // === Job/Work Details ===
                JobTitle = dto.JobTitle,
                Department = dto.Department,
                OfficeLocation = dto.OfficeLocation,
                HireDate = dto.HireDate,
                ProbationEndDate = dto.ProbationEndDate,
                EmploymentType = dto.EmploymentType,
                Salary = dto.Salary,
                WorkShift = dto.WorkShift,
                SupervisorId = dto.SupervisorId,

                // === Bank Information ===
                BankName = dto.BankName,
                BankAccountNumber = dto.BankAccountNumber,
                BankBranch = dto.BankBranch,

                // === Emergency Contact ===
                EmergencyContactName = dto.EmergencyContactName,
                EmergencyContactPhone = dto.EmergencyContactPhone,
                EmergencyRelation = dto.EmergencyRelation,

                // === System Metadata ===
                IsActive = true, // Default to active for new users
                UserRole = Role.User // Default to User role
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

        public async Task<(bool Success, string? Error, User? Result)> UpdateUserAsync(int id, UpdateUserDto dto)
        {
            var existingUser = await GetByIdAsync(id);
            if (existingUser == null)
                return (false, "User not found", null);

            // Update only the fields that are provided in the DTO
            if (dto.Name != null) existingUser.Name = dto.Name;
            if (dto.PhotoURL != null) existingUser.PhotoURL = dto.PhotoURL;
            if (dto.Gender != null) existingUser.Gender = dto.Gender;
            if (dto.Bio != null) existingUser.Bio = dto.Bio;
            
            // === Extended Personal Information ===
            if (dto.DateOfBirth.HasValue) existingUser.DateOfBirth = dto.DateOfBirth;
            if (dto.PhoneNumber != null) existingUser.PhoneNumber = dto.PhoneNumber;
            if (dto.AlternatePhone != null) existingUser.AlternatePhone = dto.AlternatePhone;
            if (dto.Address != null) existingUser.Address = dto.Address;
            if (dto.Nationality != null) existingUser.Nationality = dto.Nationality;
            if (dto.NIDOrPassport != null) existingUser.NIDOrPassport = dto.NIDOrPassport;
            if (dto.MaritalStatus.HasValue) existingUser.MaritalStatus = dto.MaritalStatus;
            if (dto.BloodGroup != null) existingUser.BloodGroup = dto.BloodGroup;

            // === Job/Work Details ===
            if (dto.JobTitle != null) existingUser.JobTitle = dto.JobTitle;
            if (dto.Department != null) existingUser.Department = dto.Department;
            if (dto.OfficeLocation != null) existingUser.OfficeLocation = dto.OfficeLocation;
            if (dto.HireDate.HasValue) existingUser.HireDate = dto.HireDate;
            if (dto.ProbationEndDate.HasValue) existingUser.ProbationEndDate = dto.ProbationEndDate;
            if (dto.EmploymentType.HasValue) existingUser.EmploymentType = dto.EmploymentType;
            if (dto.Salary.HasValue) existingUser.Salary = dto.Salary;
            if (dto.WorkShift != null) existingUser.WorkShift = dto.WorkShift;
            if (dto.SupervisorId.HasValue) existingUser.SupervisorId = dto.SupervisorId;

            // === Bank Information ===
            if (dto.BankName != null) existingUser.BankName = dto.BankName;
            if (dto.BankAccountNumber != null) existingUser.BankAccountNumber = dto.BankAccountNumber;
            if (dto.BankBranch != null) existingUser.BankBranch = dto.BankBranch;

            // === Emergency Contact ===
            if (dto.EmergencyContactName != null) existingUser.EmergencyContactName = dto.EmergencyContactName;
            if (dto.EmergencyContactPhone != null) existingUser.EmergencyContactPhone = dto.EmergencyContactPhone;
            if (dto.EmergencyRelation != null) existingUser.EmergencyRelation = dto.EmergencyRelation;

            // === System Metadata ===
            if (dto.IsActive.HasValue) existingUser.IsActive = dto.IsActive.Value;
            
            await UpdateAsync(existingUser);
            return (true, null, existingUser);
        }

        // Keep the old method for backward compatibility, but mark as obsolete
        [Obsolete("Use UpdateUserAsync(int id, UpdateUserDto dto) instead")]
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

        public UserResponseDto MapToResponseDto(User user)
        {
            return new UserResponseDto
            {
                Id = user.Id,
                
                // === Authentication ===
                Email = user.Email,
                
                // === Basic Profile ===
                Name = user.Name,
                PhotoURL = user.PhotoURL,
                Gender = user.Gender,
                Bio = user.Bio,
                Role = user.UserRole,
                Token = "", // Token should be set separately
                CreatedDate = user.CreatedDate,
                
                // === Extended Personal Information ===
                DateOfBirth = user.DateOfBirth,
                PhoneNumber = user.PhoneNumber,
                AlternatePhone = user.AlternatePhone,
                Address = user.Address,
                Nationality = user.Nationality,
                NIDOrPassport = user.NIDOrPassport,
                MaritalStatus = user.MaritalStatus,
                BloodGroup = user.BloodGroup,

                // === Job/Work Details ===
                JobTitle = user.JobTitle,
                Department = user.Department,
                OfficeLocation = user.OfficeLocation,
                HireDate = user.HireDate,
                ProbationEndDate = user.ProbationEndDate,
                EmploymentType = user.EmploymentType,
                Salary = user.Salary,
                WorkShift = user.WorkShift,
                SupervisorId = user.SupervisorId,

                // === Bank Information ===
                BankName = user.BankName,
                BankAccountNumber = user.BankAccountNumber,
                BankBranch = user.BankBranch,

                // === Emergency Contact ===
                EmergencyContactName = user.EmergencyContactName,
                EmergencyContactPhone = user.EmergencyContactPhone,
                EmergencyRelation = user.EmergencyRelation,

                // === System Metadata ===
                IsActive = user.IsActive,
                LastLogin = user.LastLogin
            };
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
