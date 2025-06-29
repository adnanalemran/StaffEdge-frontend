using System.ComponentModel.DataAnnotations;

namespace Backend.Models
{
    public class TimesheetDto
    {
        [Required(ErrorMessage = "Date is required")]
        public DateTime Date { get; set; }
        
        [Required(ErrorMessage = "Working hours is required")]
        [Range(0, 24, ErrorMessage = "Working hours must be between 0 and 24")]
        public decimal WorkingHours { get; set; }
        
        [Required(ErrorMessage = "Task is required")]
        [StringLength(500, ErrorMessage = "Task cannot exceed 500 characters")]
        public string Task { get; set; } = string.Empty;
        
        [StringLength(1000, ErrorMessage = "Comment cannot exceed 1000 characters")]
        public string? Comment { get; set; }
        
        [Required(ErrorMessage = "Category is required")]
        public Category Category { get; set; }
    }
} 