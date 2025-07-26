using System.ComponentModel.DataAnnotations;

namespace TimesheetManagement.DAL.Domain
{
    public class Holiday
    {
        [Key]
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
        public string? Type { get; set; } // National, Religious, Company, etc.

        public DateTime CreatedDate { get; set; } = DateTime.UtcNow;

        public DateTime LastUpdated { get; set; } = DateTime.UtcNow;
    }
}
