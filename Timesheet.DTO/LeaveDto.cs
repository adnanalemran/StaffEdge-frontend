using System;
using System.ComponentModel.DataAnnotations;

namespace Timesheet.DTO
{
    public class LeaveDto
    {
        public int Id { get; set; }
        
        [Required]
        [MaxLength(100)]
        public string Name { get; set; } = string.Empty;
        
        [MaxLength(500)]
        public string? Description { get; set; }
        
        public int AllowedDays { get; set; }
        
        public bool IsActive { get; set; } = true;
        
        public bool IsCarryForward { get; set; } = false;
        
        public int MaxCarryForwardDays { get; set; } = 0;
        
        [MaxLength(50)]
        public string? Color { get; set; }
        
        public DateTime CreatedDate { get; set; }
        public DateTime LastUpdated { get; set; }
    }

    public class CreateLeaveDto
    {
        [Required]
        [MaxLength(100)]
        public string Name { get; set; } = string.Empty;
        
        [MaxLength(500)]
        public string? Description { get; set; }
        
        [Required]
        [Range(1, 365)]
        public int AllowedDays { get; set; }
        
        public bool IsCarryForward { get; set; } = false;
        
        [Range(0, 365)]
        public int MaxCarryForwardDays { get; set; } = 0;
        
        [MaxLength(50)]
        public string? Color { get; set; }
    }

    public class UpdateLeaveDto
    {
        [Required]
        public int Id { get; set; }
        
        [Required]
        [MaxLength(100)]
        public string Name { get; set; } = string.Empty;
        
        [MaxLength(500)]
        public string? Description { get; set; }
        
        [Required]
        [Range(1, 365)]
        public int AllowedDays { get; set; }
        
        public bool IsActive { get; set; } = true;
        
        public bool IsCarryForward { get; set; } = false;
        
        [Range(0, 365)]
        public int MaxCarryForwardDays { get; set; } = 0;
        
        [MaxLength(50)]
        public string? Color { get; set; }
    }

    public class LeaveStatusDto
    {
        [Required]
        public int Id { get; set; }
        
        [Required]
        public bool IsActive { get; set; }
    }
}
