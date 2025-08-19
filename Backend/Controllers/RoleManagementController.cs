using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using Timesheet.DTO;
using TimesheetManagement.BLL.Interface;
using TimesheetManagement.DAL.Domain;

namespace TimesheetManagement.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class RoleManagementController : ControllerBase
    {
        private readonly IRoleManagementService _roleManagementService;

        public RoleManagementController(IRoleManagementService roleManagementService)
        {
            _roleManagementService = roleManagementService;
        }

        [HttpGet("getallusers")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<List<UserWithRoleDetailsDto>>> GetAllUsersWithRoles()
        {
            try
            {
                var users = await _roleManagementService.GetAllUsersWithRolesAsync();
                return Ok(users);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while retrieving users.", error = ex.Message });
            }
        }

        [HttpGet("getuser/{userId}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<UserWithRoleDetailsDto>> GetUserById(int userId)
        {
            try
            {
                var user = await _roleManagementService.GetUserByIdAsync(userId);
                if (user == null)
                    return NotFound(new { message = "User not found." });

                return Ok(user);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while retrieving the user.", error = ex.Message });
            }
        }

        [HttpPost("changerole")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<RoleChangeResponseDto>> ChangeUserRole([FromBody] ChangeUserRoleDto request)
        {
            try
            {
                if (!ModelState.IsValid)
                    return BadRequest(ModelState);

                // Get current admin user ID for permission validation
                var currentUserId = GetCurrentUserId();
                if (currentUserId == 0)
                    return Unauthorized(new { message = "Unable to identify current user." });

                // Validate permission
                var hasPermission = await _roleManagementService.ValidateRoleChangePermissionAsync(currentUserId, request.NewRole);
                if (!hasPermission)
                    return Forbid("Insufficient permissions to change roles.");

                // Prevent admin from changing their own role
                if (request.UserId == currentUserId)
                    return BadRequest(new { message = "You cannot change your own role." });

                var result = await _roleManagementService.ChangeUserRoleAsync(request);
                
                if (result.Success)
                    return Ok(result);
                else
                    return BadRequest(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while changing user role.", error = ex.Message });
            }
        }

        [HttpPost("bulkchangeroles")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<RoleChangeResponseDto>> BulkChangeUserRoles([FromBody] BulkRoleChangeDto request)
        {
            try
            {
                if (!ModelState.IsValid)
                    return BadRequest(ModelState);

                var currentUserId = GetCurrentUserId();
                if (currentUserId == 0)
                    return Unauthorized(new { message = "Unable to identify current user." });

                // Prevent admin from changing their own role in bulk operation
                if (request.UserIds.Contains(currentUserId))
                    return BadRequest(new { message = "You cannot include yourself in bulk role changes." });

                var hasPermission = await _roleManagementService.ValidateRoleChangePermissionAsync(currentUserId, request.NewRole);
                if (!hasPermission)
                    return Forbid("Insufficient permissions to change roles.");

                var result = await _roleManagementService.BulkChangeUserRolesAsync(request);
                
                if (result.Success)
                    return Ok(result);
                else
                    return BadRequest(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred during bulk role change.", error = ex.Message });
            }
        }

        [HttpGet("getbyrole/{role}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<List<UserRoleDto>>> GetUsersByRole(Role role)
        {
            try
            {
                var users = await _roleManagementService.GetUsersByRoleAsync(role);
                return Ok(users);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while retrieving users by role.", error = ex.Message });
            }
        }

        [HttpGet("statistics")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<Dictionary<string, int>>> GetRoleStatistics()
        {
            try
            {
                var statistics = await _roleManagementService.GetRoleStatisticsAsync();
                return Ok(statistics);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while retrieving role statistics.", error = ex.Message });
            }
        }

        [HttpGet("availableroles")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<List<RoleDto>>> GetAvailableRoles()
        {
            try
            {
                var roles = await _roleManagementService.GetAvailableRolesAsync();
                return Ok(roles);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while retrieving available roles.", error = ex.Message });
            }
        }

        [HttpGet("search")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<List<UserWithRoleDetailsDto>>> SearchUsers([FromQuery] string searchTerm = "")
        {
            try
            {
                var users = await _roleManagementService.SearchUsersAsync(searchTerm);
                return Ok(users);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while searching users.", error = ex.Message });
            }
        }

        [HttpGet("myrole")]
        public async Task<ActionResult<UserWithRoleDetailsDto>> GetMyRole()
        {
            try
            {
                var currentUserId = GetCurrentUserId();
                if (currentUserId == 0)
                    return Unauthorized(new { message = "Unable to identify current user." });

                var user = await _roleManagementService.GetUserByIdAsync(currentUserId);
                if (user == null)
                    return NotFound(new { message = "User profile not found." });

                return Ok(user);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while retrieving your role.", error = ex.Message });
            }
        }

        [HttpGet("myclaims")]
        public ActionResult GetMyClaims()
        {
            try
            {
                var claims = User.Claims.Select(c => new { c.Type, c.Value }).ToList();
                return Ok(new { claims });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while retrieving claims.", error = ex.Message });
            }
        }

    [NonAction]
    private int GetCurrentUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            return int.TryParse(userIdClaim, out var userId) ? userId : 0;
        }
    }
}
