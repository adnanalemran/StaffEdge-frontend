using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TimesheetManagement.BLL.Interface;
using Timesheet.DTO;
using System.Security.Claims;
using CoreApiResponse;
using TimesheetManagement.DAL.Domain;

namespace TimesheetManagement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class LeaveApplicationController : BaseController
    {
        private readonly ILeaveApplicationService _leaveApplicationService;

        public LeaveApplicationController(ILeaveApplicationService leaveApplicationService)
        {
            _leaveApplicationService = leaveApplicationService;
        }

        /// <summary>
        /// Get all leave applications (Admin only)
        /// </summary>
        [HttpGet]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAllLeaveApplications()
        {
            try
            {
                var leaveApplications = await _leaveApplicationService.GetAllLeaveApplicationsAsync();
                return CustomResult("Leave applications retrieved successfully", leaveApplications);
            }
            catch (Exception ex)
            {
                return CustomResult(ex.Message, System.Net.HttpStatusCode.InternalServerError);
            }
        }

        /// <summary>
        /// Get leave applications for the current user
        /// </summary>
        [HttpGet("my-applications")]
        public async Task<IActionResult> GetMyLeaveApplications()
        {
            try
            {
                var userId = GetCurrentUserId();
                var leaveApplications = await _leaveApplicationService.GetLeaveApplicationsByUserIdAsync(userId);
                return CustomResult("Your leave applications retrieved successfully", leaveApplications);
            }
            catch (Exception ex)
            {
                return CustomResult(ex.Message, System.Net.HttpStatusCode.InternalServerError);
            }
        }

        /// <summary>
        /// Get leave applications by user ID (Admin only)
        /// </summary>
        [HttpGet("user/{userId}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetLeaveApplicationsByUserId(int userId)
        {
            try
            {
                var leaveApplications = await _leaveApplicationService.GetLeaveApplicationsByUserIdAsync(userId);
                return CustomResult("Leave applications retrieved successfully", leaveApplications);
            }
            catch (Exception ex)
            {
                return CustomResult(ex.Message, System.Net.HttpStatusCode.InternalServerError);
            }
        }

        /// <summary>
        /// Get pending leave applications (Admin only)
        /// </summary>
        [HttpGet("pending")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetPendingLeaveApplications()
        {
            try
            {
                var leaveApplications = await _leaveApplicationService.GetPendingLeaveApplicationsAsync();
                return CustomResult("Pending leave applications retrieved successfully", leaveApplications);
            }
            catch (Exception ex)
            {
                return CustomResult(ex.Message, System.Net.HttpStatusCode.InternalServerError);
            }
        }

        /// <summary>
        /// Get leave application by ID
        /// </summary>
        [HttpGet("{id}")]
        public async Task<IActionResult> GetLeaveApplicationById(int id)
        {
            try
            {
                var leaveApplication = await _leaveApplicationService.GetLeaveApplicationByIdAsync(id);
                if (leaveApplication == null)
                {
                    return CustomResult("Leave application not found", System.Net.HttpStatusCode.NotFound);
                }

                // Users can only view their own applications unless they are admin
                var userId = GetCurrentUserId();
                var userRole = GetCurrentUserRole();
                
                if (userRole != "Admin" && leaveApplication.UserId != userId)
                {
                    return CustomResult("Unauthorized access", System.Net.HttpStatusCode.Forbidden);
                }

                return CustomResult("Leave application retrieved successfully", leaveApplication);
            }
            catch (Exception ex)
            {
                return CustomResult(ex.Message, System.Net.HttpStatusCode.InternalServerError);
            }
        }

        /// <summary>
        /// Create a new leave application
        /// </summary>
        [HttpPost]
        public async Task<IActionResult> CreateLeaveApplication([FromBody] CreateLeaveApplicationDto dto)
        {
            try
            {
                if (!ModelState.IsValid)
                {
                    return CustomResult("Invalid data", ModelState, System.Net.HttpStatusCode.BadRequest);
                }

                var userId = GetCurrentUserId();
                var leaveApplication = await _leaveApplicationService.CreateLeaveApplicationAsync(userId, dto);
                return CustomResult("Leave application created successfully", leaveApplication, System.Net.HttpStatusCode.Created);
            }
            catch (ArgumentException ex)
            {
                return CustomResult(ex.Message, System.Net.HttpStatusCode.BadRequest);
            }
            catch (InvalidOperationException ex)
            {
                return CustomResult(ex.Message, System.Net.HttpStatusCode.BadRequest);
            }
            catch (Exception ex)
            {
                return CustomResult(ex.Message, System.Net.HttpStatusCode.InternalServerError);
            }
        }

        /// <summary>
        /// Update a leave application
        /// </summary>
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateLeaveApplication(int id, [FromBody] UpdateLeaveApplicationDto dto)
        {
            try
            {
                if (!ModelState.IsValid)
                {
                    return CustomResult("Invalid data", ModelState, System.Net.HttpStatusCode.BadRequest);
                }

                var userId = GetCurrentUserId();
                var leaveApplication = await _leaveApplicationService.UpdateLeaveApplicationAsync(id, userId, dto);
                return CustomResult("Leave application updated successfully", leaveApplication);
            }
            catch (ArgumentException ex)
            {
                return CustomResult(ex.Message, System.Net.HttpStatusCode.BadRequest);
            }
            catch (UnauthorizedAccessException ex)
            {
                return CustomResult(ex.Message, System.Net.HttpStatusCode.Forbidden);
            }
            catch (InvalidOperationException ex)
            {
                return CustomResult(ex.Message, System.Net.HttpStatusCode.BadRequest);
            }
            catch (Exception ex)
            {
                return CustomResult(ex.Message, System.Net.HttpStatusCode.InternalServerError);
            }
        }

        /// <summary>
        /// Delete a leave application
        /// </summary>
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteLeaveApplication(int id)
        {
            try
            {
                var userId = GetCurrentUserId();
                var success = await _leaveApplicationService.DeleteLeaveApplicationAsync(id, userId);
                
                if (!success)
                {
                    return CustomResult("Leave application not found", System.Net.HttpStatusCode.NotFound);
                }

                return CustomResult("Leave application deleted successfully");
            }
            catch (UnauthorizedAccessException ex)
            {
                return CustomResult(ex.Message, System.Net.HttpStatusCode.Forbidden);
            }
            catch (InvalidOperationException ex)
            {
                return CustomResult(ex.Message, System.Net.HttpStatusCode.BadRequest);
            }
            catch (Exception ex)
            {
                return CustomResult(ex.Message, System.Net.HttpStatusCode.InternalServerError);
            }
        }

        /// <summary>
        /// Approve or reject a leave application (Admin only)
        /// </summary>
        [HttpPatch("{id}/status")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateLeaveApplicationStatus(int id, [FromBody] ApproveLeaveApplicationDto dto)
        {
            try
            {
                if (!ModelState.IsValid)
                {
                    return CustomResult("Invalid data", ModelState, System.Net.HttpStatusCode.BadRequest);
                }

                var approvedByUserId = GetCurrentUserId();
                var result = await _leaveApplicationService.ApproveLeaveApplicationAsync(id, approvedByUserId, dto);
                
                var message = dto.Status == LeaveApplicationStatus.Approved 
                    ? "Leave application approved successfully" 
                    : "Leave application rejected successfully";

                return CustomResult(message, result);
            }
            catch (ArgumentException ex)
            {
                return CustomResult(ex.Message, System.Net.HttpStatusCode.BadRequest);
            }
            catch (InvalidOperationException ex)
            {
                return CustomResult(ex.Message, System.Net.HttpStatusCode.BadRequest);
            }
            catch (Exception ex)
            {
                return CustomResult(ex.Message, System.Net.HttpStatusCode.InternalServerError);
            }
        }

        /// <summary>
        /// Get leave applications by status (Admin only)
        /// </summary>
        [HttpGet("status/{status}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetLeaveApplicationsByStatus(LeaveApplicationStatus status)
        {
            try
            {
                var leaveApplications = await _leaveApplicationService.GetLeaveApplicationsByStatusAsync(status);
                return CustomResult($"Leave applications with status '{status}' retrieved successfully", leaveApplications);
            }
            catch (Exception ex)
            {
                return CustomResult(ex.Message, System.Net.HttpStatusCode.InternalServerError);
            }
        }

        /// <summary>
        /// Get remaining leave days for a specific leave category
        /// </summary>
        [HttpGet("remaining-days/{leaveId}")]
        public async Task<IActionResult> GetRemainingLeaveDays(int leaveId, [FromQuery] int? year = null)
        {
            try
            {
                var userId = GetCurrentUserId();
                var currentYear = year ?? DateTime.Now.Year;
                var remainingDays = await _leaveApplicationService.GetRemainingLeaveDaysAsync(userId, leaveId, currentYear);
                
                return CustomResult("Remaining leave days retrieved successfully", new { 
                    LeaveId = leaveId,
                    Year = currentYear,
                    RemainingDays = remainingDays 
                });
            }
            catch (Exception ex)
            {
                return CustomResult(ex.Message, System.Net.HttpStatusCode.InternalServerError);
            }
        }

        /// <summary>
        /// Get leave applications by date range (Admin only)
        /// </summary>
        [HttpGet("date-range")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetLeaveApplicationsByDateRange([FromQuery] DateTime startDate, [FromQuery] DateTime endDate)
        {
            try
            {
                var leaveApplications = await _leaveApplicationService.GetLeaveApplicationsByDateRangeAsync(startDate, endDate);
                return CustomResult("Leave applications retrieved successfully", leaveApplications);
            }
            catch (Exception ex)
            {
                return CustomResult(ex.Message, System.Net.HttpStatusCode.InternalServerError);
            }
        }

        /// <summary>
        /// Check if user can apply for specific leave dates
        /// </summary>
        [HttpPost("can-apply")]
        public async Task<IActionResult> CanApplyForLeave([FromBody] CreateLeaveApplicationDto dto)
        {
            try
            {
                var userId = GetCurrentUserId();
                var canApply = await _leaveApplicationService.CanApplyForLeaveAsync(userId, dto.LeaveId, dto.StartDate, dto.EndDate);
                
                return CustomResult("Leave eligibility checked successfully", new { 
                    CanApply = canApply,
                    LeaveId = dto.LeaveId,
                    StartDate = dto.StartDate,
                    EndDate = dto.EndDate
                });
            }
            catch (Exception ex)
            {
                return CustomResult(ex.Message, System.Net.HttpStatusCode.InternalServerError);
            }
        }

    [NonAction]
    private int GetCurrentUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
            {
                throw new UnauthorizedAccessException("User ID not found in token");
            }
            return userId;
        }

    [NonAction]
    private string GetCurrentUserRole()
        {
            return User.FindFirst(ClaimTypes.Role)?.Value ?? string.Empty;
        }
    }
}
