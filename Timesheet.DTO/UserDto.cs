#nullable enable
using System;
using System.ComponentModel.DataAnnotations;
using TimesheetManagement.DAL.Domain;

namespace Timesheet.DTO
{
    public class UserResponseDto
    {
        public int Id { get; set; }
        
        // === Authentication ===
        public string Email { get; set; } = string.Empty;
        
        // === Basic Profile ===
        public string? Name { get; set; }
        public string? PhotoURL { get; set; }
        public string? Gender { get; set; }
        public string? Bio { get; set; }
        public Role Role { get; set; }
        public string Token { get; set; } = string.Empty;
        public DateTime CreatedDate { get; set; }
        
        // === Extended Personal Information ===
        public DateTime? DateOfBirth { get; set; }
        public string? PhoneNumber { get; set; }
        public string? AlternatePhone { get; set; }
        public string? Address { get; set; }
        public string? Nationality { get; set; }
        public string? NIDOrPassport { get; set; }
        public MaritalStatus? MaritalStatus { get; set; }
        public string? BloodGroup { get; set; }

        // === Job/Work Details ===
        public string? JobTitle { get; set; }
        public string? Department { get; set; }
        public string? OfficeLocation { get; set; }
        public DateTime? HireDate { get; set; }
        public DateTime? ProbationEndDate { get; set; }
        public EmploymentType? EmploymentType { get; set; }
        public decimal? Salary { get; set; }
        public string? WorkShift { get; set; }
        public int? SupervisorId { get; set; }

        // === Bank Information ===
        public string? BankName { get; set; }
        public string? BankAccountNumber { get; set; }
        public string? BankBranch { get; set; }

        // === Emergency Contact ===
        public string? EmergencyContactName { get; set; }
        public string? EmergencyContactPhone { get; set; }
        public string? EmergencyRelation { get; set; }

        // === System Metadata ===
        public bool IsActive { get; set; }
        public DateTime? LastLogin { get; set; }
    }

    public class RegisterUserDto
    {
        [Required(ErrorMessage = "Email is required")]
        [EmailAddress(ErrorMessage = "Invalid email address")]
        public string Email { get; set; } = string.Empty;

        [Required(ErrorMessage = "Password is required")]
        [StringLength(100, MinimumLength = 6, ErrorMessage = "Password must be at least 6 characters")]
        public string Password { get; set; } = string.Empty;

        // === Basic Profile ===
        public string? Name { get; set; }
        public string? PhotoURL { get; set; }
        public string? Gender { get; set; }
        public string? Bio { get; set; }
        
        // === Extended Personal Information ===
        public DateTime? DateOfBirth { get; set; }
        public string? PhoneNumber { get; set; }
        public string? AlternatePhone { get; set; }
        public string? Address { get; set; }
        public string? Nationality { get; set; }
        public string? NIDOrPassport { get; set; }
        public MaritalStatus? MaritalStatus { get; set; }
        public string? BloodGroup { get; set; }

        // === Job/Work Details ===
        public string? JobTitle { get; set; }
        public string? Department { get; set; }
        public string? OfficeLocation { get; set; }
        public DateTime? HireDate { get; set; }
        public DateTime? ProbationEndDate { get; set; }
        public EmploymentType? EmploymentType { get; set; }
        public decimal? Salary { get; set; }
        public string? WorkShift { get; set; }
        public int? SupervisorId { get; set; }

        // === Bank Information ===
        public string? BankName { get; set; }
        public string? BankAccountNumber { get; set; }
        public string? BankBranch { get; set; }

        // === Emergency Contact ===
        public string? EmergencyContactName { get; set; }
        public string? EmergencyContactPhone { get; set; }
        public string? EmergencyRelation { get; set; }

        // === System Metadata ===
        public Role? UserRole { get; set; }
    }

    public class UpdateUserDto
    {
        // === Basic Profile ===
        public string? Name { get; set; }
        public string? PhotoURL { get; set; }
        public string? Gender { get; set; }
        public string? Bio { get; set; }
        
        // === Extended Personal Information ===
        public DateTime? DateOfBirth { get; set; }
        public string? PhoneNumber { get; set; }
        public string? AlternatePhone { get; set; }
        public string? Address { get; set; }
        public string? Nationality { get; set; }
        public string? NIDOrPassport { get; set; }
        public MaritalStatus? MaritalStatus { get; set; }
        public string? BloodGroup { get; set; }

        // === Job/Work Details ===
        public string? JobTitle { get; set; }
        public string? Department { get; set; }
        public string? OfficeLocation { get; set; }
        public DateTime? HireDate { get; set; }
        public DateTime? ProbationEndDate { get; set; }
        public EmploymentType? EmploymentType { get; set; }
        public decimal? Salary { get; set; }
        public string? WorkShift { get; set; }
        public int? SupervisorId { get; set; }

        // === Bank Information ===
        public string? BankName { get; set; }
        public string? BankAccountNumber { get; set; }
        public string? BankBranch { get; set; }

        // === Emergency Contact ===
        public string? EmergencyContactName { get; set; }
        public string? EmergencyContactPhone { get; set; }
        public string? EmergencyRelation { get; set; }

        // === System Metadata ===
        public bool? IsActive { get; set; }
    }

    public class LoginUserDto
    {
        [Required(ErrorMessage = "Email is required")]
        [EmailAddress(ErrorMessage = "Invalid email address")]
        public string Email { get; set; } = string.Empty;

        [Required(ErrorMessage = "Password is required")]
        public string Password { get; set; } = string.Empty;
    }
} 