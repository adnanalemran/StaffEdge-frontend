using System.ComponentModel.DataAnnotations;

namespace Backend.Models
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

        public enum Role
        {
            Admin = 1,
            User = 2,
            Guest = 3
        }
        
        public Role UserRole { get; set; } = Role.User;
        public DateTime CreatedDate { get; set; } = DateTime.Now;

        // Navigation property for timesheets
        public ICollection<Timesheet> Timesheets { get; set; } = new List<Timesheet>();
    }
}
