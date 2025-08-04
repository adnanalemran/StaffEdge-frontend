using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.SqlServer; // Add this using directive for UseSqlServer extension method
using TimesheetManagement.DAL.Domain;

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
        public DbSet<WorkingDay> WorkingDays { get; set; }
        public DbSet<Holiday> Holidays { get; set; }
        public DbSet<Leave> Leaves { get; set; }
        public DbSet<LeaveApplication> LeaveApplications { get; set; }

        protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
        {
            if (!optionsBuilder.IsConfigured)
            {
                // Fallback connection string for design-time
                optionsBuilder.UseSqlServer("Server=(localdb)\\mssqllocaldb;Database=TimesheetDb;Trusted_Connection=True;");
            }
        }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            // Configure decimal precision for WorkingHours
            modelBuilder.Entity<Timesheet>()
                .Property(e => e.WorkingHours)
                .HasPrecision(18, 2); // 18 digits total, 2 decimal places

            base.OnModelCreating(modelBuilder);
        }
    }
}
