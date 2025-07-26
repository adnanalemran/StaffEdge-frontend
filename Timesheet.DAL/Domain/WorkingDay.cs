using System.ComponentModel.DataAnnotations;

namespace TimesheetManagement.DAL.Domain
{
    public class WorkingDay
    {
        [Key]
        public int Id { get; set; }
        
        [Required]
        public string DayOfWeek { get; set; } = string.Empty; // Sun, Mon, Tue, Wed, Thu, Fri, Sat
        
        public bool IsWorkingDay { get; set; } = true;
        
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    }
}
