using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Backend.Models
{
    public class Timesheet
    {
        public int Id { get; set; }
        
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
        
        [Required(ErrorMessage = "User ID is required")]
        public int UserId { get; set; }
        
        [ForeignKey("UserId")]
        public User User { get; set; } = null!;
        
        public DateTime CreatedDate { get; set; } = DateTime.Now;
        public DateTime? UpdatedDate { get; set; }
    }
    
    public enum Category
    {
        Absent = 1,
        Present = 2,
        Leave = 3
    }
} 