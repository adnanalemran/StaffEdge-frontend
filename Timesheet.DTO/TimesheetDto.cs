#nullable enable
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using TimesheetManagement.DAL.Domain;

namespace Timesheet.DTO
{
    public class TimesheetDto
    {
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
        
        // Time tracking
        public TimeOnly? CheckInTime { get; set; }
        public TimeOnly? CheckOutTime { get; set; }
        public TimeOnly? BreakStartTime { get; set; }
        public TimeOnly? BreakEndTime { get; set; }
        public decimal BreakHours { get; set; } = 0;
        
        // Location tracking
        public string? WorkLocation { get; set; }
    }

    public class TimesheetResponseDto
    {
        public int Id { get; set; }
        public DateTime Date { get; set; }
        public decimal WorkingHours { get; set; }
        public decimal OvertimeHours { get; set; }
        public string Task { get; set; } = string.Empty;
        public string? Comment { get; set; }
        public Category Category { get; set; }
        public int UserId { get; set; }
        public string? UserName { get; set; }
        
        // Metadata
        public bool IsWeekend { get; set; }
        public bool IsHoliday { get; set; }
        public string? HolidayName { get; set; }
        
        // Time tracking
        public TimeOnly? CheckInTime { get; set; }
        public TimeOnly? CheckOutTime { get; set; }
        public TimeOnly? BreakStartTime { get; set; }
        public TimeOnly? BreakEndTime { get; set; }
        public decimal BreakHours { get; set; }
        
        // Location and approval
        public string? WorkLocation { get; set; }
        public TimesheetStatus Status { get; set; }
        public int? ApprovedBy { get; set; }
        public string? ApprovedByName { get; set; }
        public DateTime? ApprovedDate { get; set; }
        public string? ApprovalComment { get; set; }
        
        public DateTime CreatedDate { get; set; }
        public DateTime? UpdatedDate { get; set; }
    }

    public class TimesheetSummaryDto
    {
        public int UserId { get; set; }
        public string? UserName { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public decimal TotalWorkingHours { get; set; }
        public decimal TotalOvertimeHours { get; set; }
        public int TotalPresentDays { get; set; }
        public int TotalAbsentDays { get; set; }
        public int TotalLeaveDays { get; set; }
        public int WeekendDays { get; set; }
        public int HolidayDays { get; set; }
        public decimal AverageHoursPerDay { get; set; }
        public List<TimesheetResponseDto> Timesheets { get; set; } = new();
    }

    public class TimesheetApprovalDto
    {
        [Required]
        public int TimesheetId { get; set; }
        
        [Required]
        public TimesheetStatus Status { get; set; }
        
        [StringLength(1000, ErrorMessage = "Approval comment cannot exceed 1000 characters")]
        public string? ApprovalComment { get; set; }
    }

    public class BulkTimesheetApprovalDto
    {
        [Required]
        public List<int> TimesheetIds { get; set; } = new();
        
        [Required]
        public TimesheetStatus Status { get; set; }
        
        [StringLength(1000, ErrorMessage = "Approval comment cannot exceed 1000 characters")]
        public string? ApprovalComment { get; set; }
    }
} 