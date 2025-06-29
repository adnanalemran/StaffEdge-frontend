using Microsoft.EntityFrameworkCore;

namespace Backend.Context
{
    public class ApplicationDBContext:DbContext
    {
        public ApplicationDBContext(DbContextOptions<ApplicationDBContext> options) : base(options)
        {
        }

        // Parameterless constructor for design-time support
        public ApplicationDBContext() { }

        public DbSet<Models.User> Users { get; set; }
        public DbSet<Models.Timesheet> Timesheets { get; set; }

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
