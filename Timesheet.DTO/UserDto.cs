#nullable enable
using System.ComponentModel.DataAnnotations;
using TimesheetManagement.DAL.Domain;

namespace Timesheet.DTO
{
    public class UserResponseDto
    {
        public int Id { get; set; }
        public string Email { get; set; } = string.Empty;
        public string? Name { get; set; }
        public string? PhotoURL { get; set; }
        public string? Gender { get; set; }
        public string? Bio { get; set; }
        public Role Role { get; set; }
        public string Token { get; set; } = string.Empty;
    }

    public class RegisterUserDto
    {
        [Required(ErrorMessage = "Email is required")]
        [EmailAddress(ErrorMessage = "Invalid email address")]
        public string Email { get; set; } = string.Empty;

        [Required(ErrorMessage = "Password is required")]
        [StringLength(100, MinimumLength = 6, ErrorMessage = "Password must be at least 6 characters")]
        public string Password { get; set; } = string.Empty;

        public string? Name { get; set; }
        public string? PhotoURL { get; set; }
        public string? Gender { get; set; }
        public string? Bio { get; set; }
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