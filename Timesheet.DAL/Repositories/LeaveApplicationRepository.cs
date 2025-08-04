using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using TimesheetManagement.DAL.Domain;
using TimesheetManagement.DAL.Domain.Context;
using TimesheetManagement.DAL.Interface;

namespace TimesheetManagement.DAL.Repositories
{
    public class LeaveApplicationRepository : ILeaveApplicationRepository
    {
        private readonly ApplicationDBContext _context;

        public LeaveApplicationRepository(ApplicationDBContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<LeaveApplication>> GetAllLeaveApplicationsAsync()
        {
            return await _context.LeaveApplications
                .Include(la => la.User)
                .Include(la => la.Leave)
                .Include(la => la.ApprovedByUser)
                .OrderByDescending(la => la.CreatedDate)
                .ToListAsync();
        }

        public async Task<IEnumerable<LeaveApplication>> GetLeaveApplicationsByUserIdAsync(int userId)
        {
            return await _context.LeaveApplications
                .Include(la => la.User)
                .Include(la => la.Leave)
                .Include(la => la.ApprovedByUser)
                .Where(la => la.UserId == userId)
                .OrderByDescending(la => la.CreatedDate)
                .ToListAsync();
        }

        public async Task<IEnumerable<LeaveApplication>> GetPendingLeaveApplicationsAsync()
        {
            return await _context.LeaveApplications
                .Include(la => la.User)
                .Include(la => la.Leave)
                .Where(la => la.Status == LeaveApplicationStatus.Pending)
                .OrderBy(la => la.CreatedDate)
                .ToListAsync();
        }

        public async Task<LeaveApplication?> GetLeaveApplicationByIdAsync(int id)
        {
            return await _context.LeaveApplications
                .Include(la => la.User)
                .Include(la => la.Leave)
                .Include(la => la.ApprovedByUser)
                .FirstOrDefaultAsync(la => la.Id == id);
        }

        public async Task<LeaveApplication> CreateLeaveApplicationAsync(LeaveApplication leaveApplication)
        {
            // Calculate days requested
            leaveApplication.DaysRequested = CalculateWorkingDays(leaveApplication.StartDate, leaveApplication.EndDate);
            leaveApplication.CreatedDate = DateTime.UtcNow;
            leaveApplication.LastUpdated = DateTime.UtcNow;

            _context.LeaveApplications.Add(leaveApplication);
            await _context.SaveChangesAsync();
            
            // Load related entities
            await _context.Entry(leaveApplication)
                .Reference(la => la.User)
                .LoadAsync();
            await _context.Entry(leaveApplication)
                .Reference(la => la.Leave)
                .LoadAsync();

            return leaveApplication;
        }

        public async Task<LeaveApplication> UpdateLeaveApplicationAsync(LeaveApplication leaveApplication)
        {
            // Recalculate days if dates changed
            leaveApplication.DaysRequested = CalculateWorkingDays(leaveApplication.StartDate, leaveApplication.EndDate);
            leaveApplication.LastUpdated = DateTime.UtcNow;

            _context.LeaveApplications.Update(leaveApplication);
            await _context.SaveChangesAsync();

            // Load related entities
            await _context.Entry(leaveApplication)
                .Reference(la => la.User)
                .LoadAsync();
            await _context.Entry(leaveApplication)
                .Reference(la => la.Leave)
                .LoadAsync();
            await _context.Entry(leaveApplication)
                .Reference(la => la.ApprovedByUser)
                .LoadAsync();

            return leaveApplication;
        }

        public async Task<bool> DeleteLeaveApplicationAsync(int id)
        {
            var leaveApplication = await _context.LeaveApplications.FindAsync(id);
            if (leaveApplication == null)
                return false;

            _context.LeaveApplications.Remove(leaveApplication);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> ApproveLeaveApplicationAsync(int id, LeaveApplicationStatus status, string? adminComments, int approvedByUserId)
        {
            var leaveApplication = await _context.LeaveApplications.FindAsync(id);
            if (leaveApplication == null)
                return false;

            leaveApplication.Status = status;
            leaveApplication.AdminComments = adminComments;
            leaveApplication.ApprovedByUserId = approvedByUserId;
            leaveApplication.ApprovedDate = DateTime.UtcNow;
            leaveApplication.LastUpdated = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<IEnumerable<LeaveApplication>> GetLeaveApplicationsByStatusAsync(LeaveApplicationStatus status)
        {
            return await _context.LeaveApplications
                .Include(la => la.User)
                .Include(la => la.Leave)
                .Include(la => la.ApprovedByUser)
                .Where(la => la.Status == status)
                .OrderByDescending(la => la.CreatedDate)
                .ToListAsync();
        }

        public async Task<IEnumerable<LeaveApplication>> GetLeaveApplicationsByDateRangeAsync(DateTime startDate, DateTime endDate)
        {
            return await _context.LeaveApplications
                .Include(la => la.User)
                .Include(la => la.Leave)
                .Include(la => la.ApprovedByUser)
                .Where(la => la.StartDate <= endDate && la.EndDate >= startDate)
                .OrderBy(la => la.StartDate)
                .ToListAsync();
        }

        public async Task<bool> HasOverlappingLeaveAsync(int userId, DateTime startDate, DateTime endDate, int? excludeApplicationId = null)
        {
            var query = _context.LeaveApplications
                .Where(la => la.UserId == userId &&
                           la.Status == LeaveApplicationStatus.Approved &&
                           la.StartDate <= endDate &&
                           la.EndDate >= startDate);

            if (excludeApplicationId.HasValue)
            {
                query = query.Where(la => la.Id != excludeApplicationId.Value);
            }

            return await query.AnyAsync();
        }

        public async Task<int> GetApprovedLeaveDaysInYearAsync(int userId, int leaveId, int year)
        {
            var startOfYear = new DateTime(year, 1, 1);
            var endOfYear = new DateTime(year, 12, 31);

            var approvedDays = await _context.LeaveApplications
                .Where(la => la.UserId == userId &&
                           la.LeaveId == leaveId &&
                           la.Status == LeaveApplicationStatus.Approved &&
                           la.StartDate <= endOfYear &&
                           la.EndDate >= startOfYear)
                .SumAsync(la => la.DaysRequested);

            return approvedDays;
        }

        private int CalculateWorkingDays(DateTime startDate, DateTime endDate)
        {
            int workingDays = 0;
            var currentDate = startDate.Date;

            while (currentDate <= endDate.Date)
            {
                // Exclude weekends (Saturday and Sunday)
                if (currentDate.DayOfWeek != DayOfWeek.Saturday && currentDate.DayOfWeek != DayOfWeek.Sunday)
                {
                    workingDays++;
                }
                currentDate = currentDate.AddDays(1);
            }

            return workingDays;
        }
    }
}
