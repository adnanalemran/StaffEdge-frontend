using System;
using System.ComponentModel.DataAnnotations;
using TimesheetManagement.DAL.Domain;

namespace Timesheet.DTO
{
    public class CreateLeaveApplicationDto
    {
        [Required]
        public int LeaveId { get; set; }

        [Required]
        public DateTime StartDate { get; set; }

        [Required]
        public DateTime EndDate { get; set; }

        public string? Reason { get; set; }

        public string? AttachmentUrl { get; set; }
    }

    public class UpdateLeaveApplicationDto
    {
        [Required]
        public int LeaveId { get; set; }

        [Required]
        public DateTime StartDate { get; set; }

        [Required]
        public DateTime EndDate { get; set; }

        public string? Reason { get; set; }

        public string? AttachmentUrl { get; set; }
    }

    public class LeaveApplicationResponseDto
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public string UserName { get; set; } = string.Empty;
        public string UserEmail { get; set; } = string.Empty;
        public int LeaveId { get; set; }
        public string LeaveName { get; set; } = string.Empty;
        public string? LeaveColor { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public int DaysRequested { get; set; }
        public string? Reason { get; set; }
        public string? AttachmentUrl { get; set; }
        public LeaveApplicationStatus Status { get; set; }
        public string? AdminComments { get; set; }
        public int? ApprovedByUserId { get; set; }
        public string? ApprovedByUserName { get; set; }
        public DateTime? ApprovedDate { get; set; }
        public DateTime CreatedDate { get; set; }
        public DateTime LastUpdated { get; set; }
    }

    public class ApproveLeaveApplicationDto
    {
        [Required]
        public LeaveApplicationStatus Status { get; set; }

        public string? AdminComments { get; set; }
    }

    public class LeaveApplicationStatusDto
    {
        public int Id { get; set; }
        public LeaveApplicationStatus Status { get; set; }
        public string? AdminComments { get; set; }
        public DateTime? ApprovedDate { get; set; }
        public string? ApprovedByUserName { get; set; }
    }
}
