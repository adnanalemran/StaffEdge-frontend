 using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TimesheetManagement.BLL.Interface;
using Timesheet.DTO;

namespace Backend.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class HolidayController : ControllerBase
    {
        private readonly IHolidayService _holidayService;

        public HolidayController(IHolidayService holidayService)
        {
            _holidayService = holidayService;
        }

        /// <summary>
        /// Get all holidays
        /// </summary>
        [HttpGet]
        public async Task<ActionResult<IEnumerable<HolidayDto>>> GetAllHolidays()
        {
            try
            {
                var holidays = await _holidayService.GetAllHolidaysAsync();
                return Ok(holidays);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while retrieving holidays.", error = ex.Message });
            }
        }

        /// <summary>
        /// Get active holidays only
        /// </summary>
        [HttpGet("active")]
        public async Task<ActionResult<IEnumerable<HolidayDto>>> GetActiveHolidays()
        {
            try
            {
                var holidays = await _holidayService.GetActiveHolidaysAsync();
                return Ok(holidays);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while retrieving active holidays.", error = ex.Message });
            }
        }

        /// <summary>
        /// Get holiday by ID
        /// </summary>
        [HttpGet("{id}")]
        public async Task<ActionResult<HolidayDto>> GetHolidayById(int id)
        {
            try
            {
                var holiday = await _holidayService.GetHolidayByIdAsync(id);
                if (holiday == null)
                {
                    return NotFound(new { message = "Holiday not found." });
                }
                return Ok(holiday);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while retrieving the holiday.", error = ex.Message });
            }
        }

        /// <summary>
        /// Get holidays by date range
        /// </summary>
        [HttpGet("daterange")]
        public async Task<ActionResult<IEnumerable<HolidayDto>>> GetHolidaysByDateRange([FromQuery] DateTime startDate, [FromQuery] DateTime endDate)
        {
            try
            {
                if (startDate > endDate)
                {
                    return BadRequest(new { message = "Start date cannot be greater than end date." });
                }

                var holidays = await _holidayService.GetHolidaysByDateRangeAsync(startDate, endDate);
                return Ok(holidays);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while retrieving holidays by date range.", error = ex.Message });
            }
        }

        /// <summary>
        /// Get holidays by type
        /// </summary>
        [HttpGet("type/{type}")]
        public async Task<ActionResult<IEnumerable<HolidayDto>>> GetHolidaysByType(string type)
        {
            try
            {
                var holidays = await _holidayService.GetHolidaysByTypeAsync(type);
                return Ok(holidays);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while retrieving holidays by type.", error = ex.Message });
            }
        }

        /// <summary>
        /// Create a new holiday
        /// </summary>
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<HolidayDto>> CreateHoliday([FromBody] CreateHolidayDto createHolidayDto)
        {
            try
            {
                if (!ModelState.IsValid)
                {
                    return BadRequest(ModelState);
                }

                var holiday = await _holidayService.CreateHolidayAsync(createHolidayDto);
                return CreatedAtAction(nameof(GetHolidayById), new { id = holiday.Id }, holiday);
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while creating the holiday.", error = ex.Message });
            }
        }

        /// <summary>
        /// Update an existing holiday
        /// </summary>
        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<HolidayDto>> UpdateHoliday(int id, [FromBody] UpdateHolidayDto updateHolidayDto)
        {
            try
            {
                if (!ModelState.IsValid)
                {
                    return BadRequest(ModelState);
                }

                var holiday = await _holidayService.UpdateHolidayAsync(id, updateHolidayDto);
                return Ok(holiday);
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
                return StatusCode(500, new { message = "An error occurred while updating the holiday.", error = ex.Message });
            }
        }

        /// <summary>
        /// Delete a holiday
        /// </summary>
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult> DeleteHoliday(int id)
        {
            try
            {
                var result = await _holidayService.DeleteHolidayAsync(id);
                if (!result)
                {
                    return NotFound(new { message = "Holiday not found." });
                }
                return NoContent();
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while deleting the holiday.", error = ex.Message });
            }
        }

        /// <summary>
        /// Toggle holiday status (activate/deactivate)
        /// </summary>
        [HttpPatch("{id}/status")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult> ToggleHolidayStatus(int id, [FromBody] HolidayStatusDto statusDto)
        {
            try
            {
                if (!ModelState.IsValid)
                {
                    return BadRequest(ModelState);
                }

                var result = await _holidayService.ToggleHolidayStatusAsync(id, statusDto.IsActive);
                if (!result)
                {
                    return NotFound(new { message = "Holiday not found." });
                }
                return Ok(new { message = $"Holiday status updated to {(statusDto.IsActive ? "active" : "inactive")}." });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while updating holiday status.", error = ex.Message });
            }
        }

        /// <summary>
        /// Check if holiday exists by date and name
        /// </summary>
        [HttpGet("exists")]
        public async Task<ActionResult<bool>> HolidayExists([FromQuery] DateTime date, [FromQuery] string name)
        {
            try
            {
                var exists = await _holidayService.HolidayExistsAsync(date, name);
                return Ok(new { exists });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while checking holiday existence.", error = ex.Message });
            }
        }
    }
}
