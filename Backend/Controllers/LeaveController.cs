using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TimesheetManagement.BLL.Interface;
using Timesheet.DTO;

namespace Backend.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class LeaveController : ControllerBase
    {
        private readonly ILeaveService _leaveService;

        public LeaveController(ILeaveService leaveService)
        {
            _leaveService = leaveService;
        }

        /// <summary>
        /// Get all leave categories
        /// </summary>
        [HttpGet]
        public async Task<ActionResult<IEnumerable<LeaveDto>>> GetAllLeaves()
        {
            try
            {
                var leaves = await _leaveService.GetAllLeavesAsync();
                return Ok(leaves);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while retrieving leave categories.", error = ex.Message });
            }
        }

        /// <summary>
        /// Get active leave categories only
        /// </summary>
        [HttpGet("active")]
        public async Task<ActionResult<IEnumerable<LeaveDto>>> GetActiveLeaves()
        {
            try
            {
                var leaves = await _leaveService.GetActiveLeavesAsync();
                return Ok(leaves);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while retrieving active leave categories.", error = ex.Message });
            }
        }

        /// <summary>
        /// Get leave category by ID
        /// </summary>
        [HttpGet("{id}")]
        public async Task<ActionResult<LeaveDto>> GetLeaveById(int id)
        {
            try
            {
                var leave = await _leaveService.GetLeaveByIdAsync(id);
                if (leave == null)
                {
                    return NotFound(new { message = "Leave category not found." });
                }
                return Ok(leave);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while retrieving the leave category.", error = ex.Message });
            }
        }

        /// <summary>
        /// Create a new leave category
        /// </summary>
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<LeaveDto>> CreateLeave([FromBody] CreateLeaveDto createLeaveDto)
        {
            try
            {
                if (!ModelState.IsValid)
                {
                    return BadRequest(ModelState);
                }

                var leave = await _leaveService.CreateLeaveAsync(createLeaveDto);
                return CreatedAtAction(nameof(GetLeaveById), new { id = leave.Id }, leave);
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while creating the leave category.", error = ex.Message });
            }
        }

        /// <summary>
        /// Update an existing leave category
        /// </summary>
        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<LeaveDto>> UpdateLeave(int id, [FromBody] UpdateLeaveDto updateLeaveDto)
        {
            try
            {
                if (!ModelState.IsValid)
                {
                    return BadRequest(ModelState);
                }

                var leave = await _leaveService.UpdateLeaveAsync(id, updateLeaveDto);
                return Ok(leave);
            }
            catch (ArgumentException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while updating the leave category.", error = ex.Message });
            }
        }

        /// <summary>
        /// Delete a leave category
        /// </summary>
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult> DeleteLeave(int id)
        {
            try
            {
                var result = await _leaveService.DeleteLeaveAsync(id);
                if (!result)
                {
                    return NotFound(new { message = "Leave category not found." });
                }
                return NoContent();
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while deleting the leave category.", error = ex.Message });
            }
        }

        /// <summary>
        /// Toggle leave category status (activate/deactivate)
        /// </summary>
        [HttpPatch("{id}/status")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult> ToggleLeaveStatus(int id, [FromBody] LeaveStatusDto statusDto)
        {
            try
            {
                if (!ModelState.IsValid)
                {
                    return BadRequest(ModelState);
                }

                var result = await _leaveService.ToggleLeaveStatusAsync(id, statusDto.IsActive);
                if (!result)
                {
                    return NotFound(new { message = "Leave category not found." });
                }
                return Ok(new { message = $"Leave category status updated to {(statusDto.IsActive ? "active" : "inactive")}." });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while updating leave category status.", error = ex.Message });
            }
        }

        /// <summary>
        /// Check if leave category exists by name
        /// </summary>
        [HttpGet("exists")]
        public async Task<ActionResult<bool>> LeaveExists([FromQuery] string name)
        {
            try
            {
                var exists = await _leaveService.LeaveExistsAsync(name);
                return Ok(new { exists });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while checking leave category existence.", error = ex.Message });
            }
        }
    }
}
