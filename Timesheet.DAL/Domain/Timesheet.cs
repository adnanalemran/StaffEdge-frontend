using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace TimesheetManagement.DAL.Domain
{
    public class Timesheet
    {
        public int Id { get; set; }

        [Required(ErrorMessage = "Date is required")]
        public DateTime Date { get; set; }

        [Range(0, 24, ErrorMessage = "Working hours must be between 0 and 24")]
        public decimal WorkingHours { get; set; }

        [Range(0, 24, ErrorMessage = "Overtime hours must be between 0 and 24")]
        public decimal OvertimeHours { get; set; } = 0;

        [StringLength(500, ErrorMessage = "Task cannot exceed 500 characters")]
        public string Task { get; set; } = string.Empty;

        [StringLength(1000, ErrorMessage = "Comment cannot exceed 1000 characters")]
        public string? Comment { get; set; }

        [Required(ErrorMessage = "Category is required")]
        public Category Category { get; set; }

        [Required(ErrorMessage = "User ID is required")]
        public int UserId { get; set; }

        [ForeignKey("UserId")]
        public User? User { get; set; }

        // Additional metadata fields
        public bool IsWeekend { get; set; } = false;
        public bool IsHoliday { get; set; } = false;
        public string? HolidayName { get; set; }
        
        // Time tracking
        public TimeOnly? CheckInTime { get; set; }
        public TimeOnly? CheckOutTime { get; set; }
        public TimeOnly? BreakStartTime { get; set; }
        public TimeOnly? BreakEndTime { get; set; }
        public decimal BreakHours { get; set; } = 0;
        
        // Location tracking (optional)
        public string? WorkLocation { get; set; }
        public string? IPAddress { get; set; }
        
        // Approval workflow
        public TimesheetStatus Status { get; set; } = TimesheetStatus.Draft;
        public int? ApprovedBy { get; set; }
        public DateTime? ApprovedDate { get; set; }
        public string? ApprovalComment { get; set; }

        public DateTime CreatedDate { get; set; } = DateTime.Now;
        public DateTime? UpdatedDate { get; set; }
    }
}
