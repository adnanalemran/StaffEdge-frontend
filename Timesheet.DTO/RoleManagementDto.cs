using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using TimesheetManagement.DAL.Domain;

namespace Timesheet.DTO
{
    public class UserRoleDto
    {
        public int Id { get; set; }
        public string Email { get; set; } = string.Empty;
        public string? Name { get; set; }
        public Role UserRole { get; set; }
        public DateTime CreatedDate { get; set; }
    }

    public class ChangeUserRoleDto
    {
        [Required(ErrorMessage = "User ID is required.")]
        public int UserId { get; set; }

        [Required(ErrorMessage = "Role is required.")]
        public Role NewRole { get; set; }
    }

    public class RoleDto
    {
        public int RoleId { get; set; }
        public string RoleName { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
    }

    public class UserWithRoleDetailsDto
    {
        public int Id { get; set; }
        public string Email { get; set; } = string.Empty;
        public string? Name { get; set; }
        public string? PhotoURL { get; set; }
        public string? Gender { get; set; }
        public string? Bio { get; set; }
        public Role UserRole { get; set; }
        public string RoleName { get; set; } = string.Empty;
        public DateTime CreatedDate { get; set; }
        public DateTime? LastUpdated { get; set; }
    }

    public class BulkRoleChangeDto
    {
        [Required(ErrorMessage = "User IDs are required.")]
        public List<int> UserIds { get; set; } = new List<int>();

        [Required(ErrorMessage = "Role is required.")]
        public Role NewRole { get; set; }
    }

    public class RoleChangeResponseDto
    {
        public bool Success { get; set; }
        public string Message { get; set; } = string.Empty;
        public List<UserRoleDto> UpdatedUsers { get; set; } = new List<UserRoleDto>();
        public List<string> Errors { get; set; } = new List<string>();
    }
}
