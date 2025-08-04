using System.ComponentModel.DataAnnotations;

namespace TimesheetManagement.DAL.Domain
{
    public class Leave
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
        
        public DateTime CreatedDate { get; set; } = DateTime.UtcNow;
        public DateTime LastUpdated { get; set; } = DateTime.UtcNow;
    }
}
