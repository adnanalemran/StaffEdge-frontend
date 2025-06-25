using System.ComponentModel.DataAnnotations;

namespace Backend.Models
{
    public class User
    {
        public int Id { get; set; }
        [Required(ErrorMessage = "Please Enter Email."),]
        public string Email { get; set; }

        [Required(ErrorMessage = "Please Enter Password."),]
        public string? Password { get; set; }
        public string? Name { get; set; }
        public string? PhotoURL { get; set; }
        public string? Gender { get; set; }

        public enum Role
        {
            Admin = 1,
            User = 2,
            Guest = 3
        }
        public DateTime CreatedDate { get; set; } = DateTime.Now;

    }
}
