using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using AutoMapper;
using TimesheetManagement.BLL.Interface;
using TimesheetManagement.DAL.Domain;
using TimesheetManagement.DAL.Interface;
using Timesheet.DTO;

namespace TimesheetManagement.BLL.Services
{
    public class LeaveApplicationService : ILeaveApplicationService
    {
        private readonly ILeaveApplicationRepository _leaveApplicationRepository;
        private readonly ILeaveRepository _leaveRepository;
        private readonly IUserService _userService;
        private readonly IMapper _mapper;

        public LeaveApplicationService(
            ILeaveApplicationRepository leaveApplicationRepository,
            ILeaveRepository leaveRepository,
            IUserService userService,
            IMapper mapper)
        {
            _leaveApplicationRepository = leaveApplicationRepository;
            _leaveRepository = leaveRepository;
            _userService = userService;
            _mapper = mapper;
        }

        public async Task<IEnumerable<LeaveApplicationResponseDto>> GetAllLeaveApplicationsAsync()
        {
            var leaveApplications = await _leaveApplicationRepository.GetAllLeaveApplicationsAsync();
            return leaveApplications.Select(MapToResponseDto);
        }

        public async Task<IEnumerable<LeaveApplicationResponseDto>> GetLeaveApplicationsByUserIdAsync(int userId)
        {
            var leaveApplications = await _leaveApplicationRepository.GetLeaveApplicationsByUserIdAsync(userId);
            return leaveApplications.Select(MapToResponseDto);
        }

        public async Task<IEnumerable<LeaveApplicationResponseDto>> GetPendingLeaveApplicationsAsync()
        {
            var leaveApplications = await _leaveApplicationRepository.GetPendingLeaveApplicationsAsync();
            return leaveApplications.Select(MapToResponseDto);
        }

        public async Task<LeaveApplicationResponseDto?> GetLeaveApplicationByIdAsync(int id)
        {
            var leaveApplication = await _leaveApplicationRepository.GetLeaveApplicationByIdAsync(id);
            return leaveApplication == null ? null : MapToResponseDto(leaveApplication);
        }

        public async Task<LeaveApplicationResponseDto> CreateLeaveApplicationAsync(int userId, CreateLeaveApplicationDto dto)
        {
            // Validate leave category exists and is active
            var leave = await _leaveRepository.GetLeaveByIdAsync(dto.LeaveId);
            if (leave == null || !leave.IsActive)
            {
                throw new ArgumentException("Invalid or inactive leave category");
            }

            // Validate user exists
            var user = await _userService.GetByIdAsync(userId);
            if (user == null)
            {
                throw new ArgumentException("User not found");
            }

            // Validate dates
            if (dto.StartDate > dto.EndDate)
            {
                throw new ArgumentException("Start date cannot be after end date");
            }

            if (dto.StartDate < DateTime.Today)
            {
                throw new ArgumentException("Cannot apply for leave in the past");
            }

            // Check if user can apply for this leave
            if (!await CanApplyForLeaveAsync(userId, dto.LeaveId, dto.StartDate, dto.EndDate))
            {
                throw new InvalidOperationException("Cannot apply for leave: insufficient leave balance or overlapping leave exists");
            }

            var leaveApplication = new LeaveApplication
            {
                UserId = userId,
                LeaveId = dto.LeaveId,
                StartDate = dto.StartDate,
                EndDate = dto.EndDate,
                Reason = dto.Reason,
                AttachmentUrl = dto.AttachmentUrl,
                Status = LeaveApplicationStatus.Pending
            };

            var createdApplication = await _leaveApplicationRepository.CreateLeaveApplicationAsync(leaveApplication);
            return MapToResponseDto(createdApplication);
        }

        public async Task<LeaveApplicationResponseDto> UpdateLeaveApplicationAsync(int id, int userId, UpdateLeaveApplicationDto dto)
        {
            var leaveApplication = await _leaveApplicationRepository.GetLeaveApplicationByIdAsync(id);
            if (leaveApplication == null)
            {
                throw new ArgumentException("Leave application not found");
            }

            // Only allow updates if the application belongs to the user and is still pending
            if (leaveApplication.UserId != userId)
            {
                throw new UnauthorizedAccessException("You can only update your own leave applications");
            }

            if (leaveApplication.Status != LeaveApplicationStatus.Pending)
            {
                throw new InvalidOperationException("Can only update pending leave applications");
            }

            // Validate leave category exists and is active
            var leave = await _leaveRepository.GetLeaveByIdAsync(dto.LeaveId);
            if (leave == null || !leave.IsActive)
            {
                throw new ArgumentException("Invalid or inactive leave category");
            }

            // Validate dates
            if (dto.StartDate > dto.EndDate)
            {
                throw new ArgumentException("Start date cannot be after end date");
            }

            if (dto.StartDate < DateTime.Today)
            {
                throw new ArgumentException("Cannot apply for leave in the past");
            }

            // Check if user can apply for this leave (excluding current application)
            if (!await CanApplyForLeaveAsync(userId, dto.LeaveId, dto.StartDate, dto.EndDate, id))
            {
                throw new InvalidOperationException("Cannot update leave: insufficient leave balance or overlapping leave exists");
            }

            leaveApplication.LeaveId = dto.LeaveId;
            leaveApplication.StartDate = dto.StartDate;
            leaveApplication.EndDate = dto.EndDate;
            leaveApplication.Reason = dto.Reason;
            leaveApplication.AttachmentUrl = dto.AttachmentUrl;

            var updatedApplication = await _leaveApplicationRepository.UpdateLeaveApplicationAsync(leaveApplication);
            return MapToResponseDto(updatedApplication);
        }

        public async Task<bool> DeleteLeaveApplicationAsync(int id, int userId)
        {
            var leaveApplication = await _leaveApplicationRepository.GetLeaveApplicationByIdAsync(id);
            if (leaveApplication == null)
            {
                return false;
            }

            // Only allow deletion if the application belongs to the user and is still pending
            if (leaveApplication.UserId != userId)
            {
                throw new UnauthorizedAccessException("You can only delete your own leave applications");
            }

            if (leaveApplication.Status != LeaveApplicationStatus.Pending)
            {
                throw new InvalidOperationException("Can only delete pending leave applications");
            }

            return await _leaveApplicationRepository.DeleteLeaveApplicationAsync(id);
        }

        public async Task<LeaveApplicationStatusDto> ApproveLeaveApplicationAsync(int id, int approvedByUserId, ApproveLeaveApplicationDto dto)
        {
            var leaveApplication = await _leaveApplicationRepository.GetLeaveApplicationByIdAsync(id);
            if (leaveApplication == null)
            {
                throw new ArgumentException("Leave application not found");
            }

            if (leaveApplication.Status != LeaveApplicationStatus.Pending)
            {
                throw new InvalidOperationException("Can only approve/reject pending leave applications");
            }

            var success = await _leaveApplicationRepository.ApproveLeaveApplicationAsync(
                id, dto.Status, dto.AdminComments, approvedByUserId);

            if (!success)
            {
                throw new InvalidOperationException("Failed to update leave application status");
            }

            // Get the updated application to return status info
            var updatedApplication = await _leaveApplicationRepository.GetLeaveApplicationByIdAsync(id);
            
            return new LeaveApplicationStatusDto
            {
                Id = updatedApplication!.Id,
                Status = updatedApplication.Status,
                AdminComments = updatedApplication.AdminComments,
                ApprovedDate = updatedApplication.ApprovedDate,
                ApprovedByUserName = updatedApplication.ApprovedByUser?.Name
            };
        }

        public async Task<IEnumerable<LeaveApplicationResponseDto>> GetLeaveApplicationsByStatusAsync(LeaveApplicationStatus status)
        {
            var leaveApplications = await _leaveApplicationRepository.GetLeaveApplicationsByStatusAsync(status);
            return leaveApplications.Select(MapToResponseDto);
        }

        public async Task<IEnumerable<LeaveApplicationResponseDto>> GetLeaveApplicationsByDateRangeAsync(DateTime startDate, DateTime endDate)
        {
            var leaveApplications = await _leaveApplicationRepository.GetLeaveApplicationsByDateRangeAsync(startDate, endDate);
            return leaveApplications.Select(MapToResponseDto);
        }

        public async Task<int> GetRemainingLeaveDaysAsync(int userId, int leaveId, int year)
        {
            var leave = await _leaveRepository.GetLeaveByIdAsync(leaveId);
            if (leave == null || !leave.IsActive)
            {
                return 0;
            }

            var usedDays = await _leaveApplicationRepository.GetApprovedLeaveDaysInYearAsync(userId, leaveId, year);
            return Math.Max(0, leave.AllowedDays - usedDays);
        }

        public async Task<bool> CanApplyForLeaveAsync(int userId, int leaveId, DateTime startDate, DateTime endDate, int? excludeApplicationId = null)
        {
            // Check for overlapping approved leave
            if (await _leaveApplicationRepository.HasOverlappingLeaveAsync(userId, startDate, endDate, excludeApplicationId))
            {
                return false;
            }

            // Calculate days requested
            var daysRequested = CalculateWorkingDays(startDate, endDate);
            
            // Check if user has enough leave balance
            var remainingDays = await GetRemainingLeaveDaysAsync(userId, leaveId, startDate.Year);
            return remainingDays >= daysRequested;
        }

        private LeaveApplicationResponseDto MapToResponseDto(LeaveApplication leaveApplication)
        {
            return new LeaveApplicationResponseDto
            {
                Id = leaveApplication.Id,
                UserId = leaveApplication.UserId,
                UserName = leaveApplication.User?.Name ?? string.Empty,
                UserEmail = leaveApplication.User?.Email ?? string.Empty,
                LeaveId = leaveApplication.LeaveId,
                LeaveName = leaveApplication.Leave?.Name ?? string.Empty,
                LeaveColor = leaveApplication.Leave?.Color,
                StartDate = leaveApplication.StartDate,
                EndDate = leaveApplication.EndDate,
                DaysRequested = leaveApplication.DaysRequested,
                Reason = leaveApplication.Reason,
                AttachmentUrl = leaveApplication.AttachmentUrl,
                Status = leaveApplication.Status,
                AdminComments = leaveApplication.AdminComments,
                ApprovedByUserId = leaveApplication.ApprovedByUserId,
                ApprovedByUserName = leaveApplication.ApprovedByUser?.Name,
                ApprovedDate = leaveApplication.ApprovedDate,
                CreatedDate = leaveApplication.CreatedDate,
                LastUpdated = leaveApplication.LastUpdated
            };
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
