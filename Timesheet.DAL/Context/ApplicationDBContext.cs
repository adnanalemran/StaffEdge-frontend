using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.SqlServer; // Add this using directive for UseSqlServer extension method

namespace TimesheetManagement.DAL.Domain.Context
{
    public class ApplicationDBContext:DbContext
    {
        public ApplicationDBContext(DbContextOptions<ApplicationDBContext> options) : base(options)
        {
        }

        // Parameterless constructor for design-time support
        public ApplicationDBContext() { }

        public DbSet<User> Users { get; set; }
        public DbSet<Timesheet> Timesheets { get; set; }

        protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
        {
            if (!optionsBuilder.IsConfigured)
            {
                // Fallback connection string for design-time
                optionsBuilder.UseSqlServer("Server=(localdb)\\mssqllocaldb;Database=TimesheetDb;Trusted_Connection=True;");
            }
        }
    }
}
