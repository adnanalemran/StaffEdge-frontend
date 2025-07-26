using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace TimesheetManagement.DAL.Domain
{
    public enum Role
    {
        Admin,
        Manager,
        User
    }

    public enum EmploymentType
    {
        FullTime,
        PartTime,
        Contract,
        Intern
    }

    public enum MaritalStatus
    {
        Single,
        Married,
        Divorced,
        Widowed
    }

    public class User
    {
        public int Id { get; set; }

        // === Authentication ===
        [Required(ErrorMessage = "Please Enter Email.")]
        public string Email { get; set; } = string.Empty;

        [Required(ErrorMessage = "Please Enter Password.")]
        public string Password { get; set; } = string.Empty;

        // === Basic Profile ===
        public string? Name { get; set; }
        public string? PhotoURL { get; set; }
        public string? Gender { get; set; }
        public string? Bio { get; set; }
        public int MyProperty { get; set; }
        public Role UserRole { get; set; } = Role.User;
        public DateTime CreatedDate { get; set; } = DateTime.Now;

        // === Extended Personal Information ===
        public DateTime? DateOfBirth { get; set; }
        public string? PhoneNumber { get; set; }
        public string? AlternatePhone { get; set; }
        public string? Address { get; set; }
        public string? Nationality { get; set; }
        public string? NIDOrPassport { get; set; }
        public MaritalStatus? MaritalStatus { get; set; }
        public string? BloodGroup { get; set; }

        // === Job/Work Details ===
        public string? JobTitle { get; set; }
        public string? Department { get; set; }
        public string? OfficeLocation { get; set; }
        public DateTime? HireDate { get; set; }
        public DateTime? ProbationEndDate { get; set; }
        public EmploymentType? EmploymentType { get; set; }
        public decimal? Salary { get; set; }
        public string? WorkShift { get; set; }
        public int? SupervisorId { get; set; } // for reporting manager

        // === Bank Information ===
        public string? BankName { get; set; }
        public string? BankAccountNumber { get; set; }
        public string? BankBranch { get; set; }

        // === Emergency Contact ===
        public string? EmergencyContactName { get; set; }
        public string? EmergencyContactPhone { get; set; }
        public string? EmergencyRelation { get; set; }

        // === System Metadata ===
        public bool IsActive { get; set; } = true;
        public DateTime? LastLogin { get; set; }
        public string? IPAddress { get; set; }

        // === Navigation Properties ===
        public ICollection<Timesheet> Timesheets { get; set; } = new List<Timesheet>();
    }
}
