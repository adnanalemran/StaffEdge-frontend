using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace TimesheetManagement.DAL.Domain
{
    public class User
    {
        public int Id { get; set; }

        [Required(ErrorMessage = "Please Enter Email.")]
        public string Email { get; set; } = string.Empty;

        [Required(ErrorMessage = "Please Enter Password.")]
        public string Password { get; set; } = string.Empty;

        public string? Name { get; set; }
        public string? PhotoURL { get; set; }
        public string? Gender { get; set; }
        public string? Bio { get; set; }
        public int MyProperty { get; set; }
        public Role UserRole { get; set; } = Role.User;
        public DateTime CreatedDate { get; set; } = DateTime.Now;

        // Navigation property for timesheets
        public ICollection<Timesheet> Timesheets { get; set; } = new List<Timesheet>();
    }
}
