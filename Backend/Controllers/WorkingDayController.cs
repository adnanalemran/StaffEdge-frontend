using AutoMapper;
using CoreApiResponse;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Net;
using System.Security.Claims;
using Timesheet.DTO;
using TimesheetManagement.BLL.Interface;

namespace TimesheetManagement.API.Controllers
{
    [Route("api/[controller]/[action]")]
    [ApiController]
    [Authorize]
    public class WorkingDayController : BaseController
    {
        private readonly IWorkingDayService _workingDayService;
        private readonly IMapper _mapper;

        public WorkingDayController(IWorkingDayService workingDayService, IMapper mapper)
        {
            _workingDayService = workingDayService;
            _mapper = mapper;
        }

        // GET: api/workingday/getall
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            try
            {
                // Check if user is Admin
                var roleClaim = User.FindFirst(ClaimTypes.Role);
                if (roleClaim == null || roleClaim.Value != "Admin")
                {
                    return CustomResult("Only administrators can access working day settings", HttpStatusCode.Forbidden);
                }

                var workingDays = await _workingDayService.GetAllAsync();
                var workingDaysDto = _mapper.Map<List<WorkingDayDto>>(workingDays);
                
                return CustomResult("Working days retrieved successfully", workingDaysDto);
            }
            catch (Exception ex)
            {
                return CustomResult($"Error retrieving working days: {ex.Message}", HttpStatusCode.InternalServerError);
            }
        }

        // GET: api/workingday/getworkingdays
        [HttpGet]
        public async Task<IActionResult> GetWorkingDays()
        {
            try
            {
                // Check if user is Admin
                var roleClaim = User.FindFirst(ClaimTypes.Role);
                if (roleClaim == null || roleClaim.Value != "Admin")
                {
                    return CustomResult("Only administrators can access working day settings", HttpStatusCode.Forbidden);
                }

                var response = await _workingDayService.GetWorkingDaysAsync();
                return CustomResult("Working days configuration retrieved successfully", response);
            }
            catch (Exception ex)
            {
                return CustomResult($"Error retrieving working days configuration: {ex.Message}", HttpStatusCode.InternalServerError);
            }
        }

        // POST: api/workingday/updateworkingdays
        [HttpPost]
        public async Task<IActionResult> UpdateWorkingDays([FromBody] UpdateWorkingDaysDto dto)
        {
            try
            {
                // Check if user is Admin
                var roleClaim = User.FindFirst(ClaimTypes.Role);
                if (roleClaim == null || roleClaim.Value != "Admin")
                {
                    return CustomResult("Only administrators can update working day settings", HttpStatusCode.Forbidden);
                }

                if (!ModelState.IsValid)
                {
                    return CustomResult("Invalid input data", HttpStatusCode.BadRequest);
                }

                // Validate that all provided days are valid
                var validDays = new List<string> { "Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat" };
                var invalidDays = dto.WorkingDays.Where(day => !validDays.Contains(day)).ToList();
                
                if (invalidDays.Any())
                {
                    return CustomResult($"Invalid day(s) provided: {string.Join(", ", invalidDays)}", HttpStatusCode.BadRequest);
                }

                var success = await _workingDayService.UpdateWorkingDaysAsync(dto);
                
                if (success)
                {
                    return CustomResult("Working days updated successfully", dto.WorkingDays);
                }
                else
                {
                    return CustomResult("Failed to update working days", HttpStatusCode.InternalServerError);
                }
            }
            catch (Exception ex)
            {
                return CustomResult($"Error updating working days: {ex.Message}", HttpStatusCode.InternalServerError);
            }
        }

        // POST: api/workingday/initialize
        [HttpPost]
        public async Task<IActionResult> Initialize()
        {
            try
            {
                // Check if user is Admin
                var roleClaim = User.FindFirst(ClaimTypes.Role);
                if (roleClaim == null || roleClaim.Value != "Admin")
                {
                    return CustomResult("Only administrators can initialize working day settings", HttpStatusCode.Forbidden);
                }

                var success = await _workingDayService.InitializeDefaultWorkingDaysAsync();
                
                if (success)
                {
                    return CustomResult("Working days initialized successfully with default settings (Monday to Friday)");
                }
                else
                {
                    return CustomResult("Failed to initialize working days", HttpStatusCode.InternalServerError);
                }
            }
            catch (Exception ex)
            {
                return CustomResult($"Error initializing working days: {ex.Message}", HttpStatusCode.InternalServerError);
            }
        }

        // GET: api/workingday/getbyid/{id}
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            try
            {
                // Check if user is Admin
                var roleClaim = User.FindFirst(ClaimTypes.Role);
                if (roleClaim == null || roleClaim.Value != "Admin")
                {
                    return CustomResult("Only administrators can access working day settings", HttpStatusCode.Forbidden);
                }

                var workingDay = await _workingDayService.GetByIdAsync(id);
                
                if (workingDay == null)
                {
                    return CustomResult("Working day not found", HttpStatusCode.NotFound);
                }

                var workingDayDto = _mapper.Map<WorkingDayDto>(workingDay);
                return CustomResult("Working day retrieved successfully", workingDayDto);
            }
            catch (Exception ex)
            {
                return CustomResult($"Error retrieving working day: {ex.Message}", HttpStatusCode.InternalServerError);
            }
        }

        // PUT: api/workingday/update/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] WorkingDayDto dto)
        {
            try
            {
                // Check if user is Admin
                var roleClaim = User.FindFirst(ClaimTypes.Role);
                if (roleClaim == null || roleClaim.Value != "Admin")
                {
                    return CustomResult("Only administrators can update working day settings", HttpStatusCode.Forbidden);
                }

                if (!ModelState.IsValid)
                {
                    return CustomResult("Invalid input data", HttpStatusCode.BadRequest);
                }

                var updatedWorkingDay = await _workingDayService.UpdateAsync(id, dto);
                
                if (updatedWorkingDay == null)
                {
                    return CustomResult("Working day not found", HttpStatusCode.NotFound);
                }

                var workingDayDto = _mapper.Map<WorkingDayDto>(updatedWorkingDay);
                return CustomResult("Working day updated successfully", workingDayDto);
            }
            catch (Exception ex)
            {
                return CustomResult($"Error updating working day: {ex.Message}", HttpStatusCode.InternalServerError);
            }
        }

        // DELETE: api/workingday/delete/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            try
            {
                // Check if user is Admin
                var roleClaim = User.FindFirst(ClaimTypes.Role);
                if (roleClaim == null || roleClaim.Value != "Admin")
                {
                    return CustomResult("Only administrators can delete working day settings", HttpStatusCode.Forbidden);
                }

                var success = await _workingDayService.DeleteAsync(id);
                
                if (success)
                {
                    return CustomResult("Working day deleted successfully");
                }
                else
                {
                    return CustomResult("Working day not found", HttpStatusCode.NotFound);
                }
            }
            catch (Exception ex)
            {
                return CustomResult($"Error deleting working day: {ex.Message}", HttpStatusCode.InternalServerError);
            }
        }
    }
}
