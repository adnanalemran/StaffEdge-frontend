using System;
using System.ComponentModel.DataAnnotations;

namespace Timesheet.DTO
{
    public class HolidayDto
    {
        public int Id { get; set; }
        
        [Required]
        [MaxLength(200)]
        public string Name { get; set; } = string.Empty;
        
        [Required]
        public DateTime Date { get; set; }
        
        [MaxLength(500)]
        public string? Description { get; set; }
        
        public bool IsActive { get; set; } = true;
        
        public bool IsRecurring { get; set; } = false;
        
        [MaxLength(50)]
        public string? Type { get; set; }
        
        public DateTime CreatedDate { get; set; }
        public DateTime LastUpdated { get; set; }
    }

    public class CreateHolidayDto
    {
        [Required]
        [MaxLength(200)]
        public string Name { get; set; } = string.Empty;
        
        [Required]
        public DateTime Date { get; set; }
        
        [MaxLength(500)]
        public string? Description { get; set; }
        
        public bool IsActive { get; set; } = true;
        
        public bool IsRecurring { get; set; } = false;
        
        [MaxLength(50)]
        public string? Type { get; set; }
    }

    public class UpdateHolidayDto
    {
        [Required]
        public int Id { get; set; }
        
        [Required]
        [MaxLength(200)]
        public string Name { get; set; } = string.Empty;
        
        [Required]
        public DateTime Date { get; set; }
        
        [MaxLength(500)]
        public string? Description { get; set; }
        
        public bool IsActive { get; set; } = true;
        
        public bool IsRecurring { get; set; } = false;
        
        [MaxLength(50)]
        public string? Type { get; set; }
    }

    public class HolidayStatusDto
    {
        [Required]
        public int Id { get; set; }
        
        [Required]
        public bool IsActive { get; set; }
    }
}
