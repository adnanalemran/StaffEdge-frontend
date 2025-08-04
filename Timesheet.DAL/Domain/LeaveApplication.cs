using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace TimesheetManagement.DAL.Domain
{
    public enum LeaveApplicationStatus
    {
        Pending = 0,
        Approved = 1,
        Rejected = 2,
        Cancelled = 3
    }
    public class LeaveApplication
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int UserId { get; set; }

        [ForeignKey("UserId")]
        public virtual User User { get; set; } = null!;

        [Required]
        public int LeaveId { get; set; }

        [ForeignKey("LeaveId")]
        public virtual Leave Leave { get; set; } = null!;

        [Required]
        public DateTime StartDate { get; set; }

        [Required]
        public DateTime EndDate { get; set; }

        [Required]
        public int DaysRequested { get; set; }

        [StringLength(1000)]
        public string? Reason { get; set; }

        [StringLength(500)]
        public string? AttachmentUrl { get; set; }

        [Required]
        public LeaveApplicationStatus Status { get; set; } = LeaveApplicationStatus.Pending;

        [StringLength(1000)]
        public string? AdminComments { get; set; }

        public int? ApprovedByUserId { get; set; }

        [ForeignKey("ApprovedByUserId")]
        public virtual User? ApprovedByUser { get; set; }

        public DateTime? ApprovedDate { get; set; }

        [Required]
        public DateTime CreatedDate { get; set; } = DateTime.UtcNow;

        [Required]
        public DateTime LastUpdated { get; set; } = DateTime.UtcNow;
    }
}
