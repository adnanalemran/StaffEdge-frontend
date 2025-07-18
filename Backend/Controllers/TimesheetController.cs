
using CoreApiResponse;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System.Net;
using System.Security.Claims;
using Timesheet.DTO;
using TimesheetManagement.BLL.Interface;
using TimesheetManagement.DAL.Domain;
using AutoMapper;

namespace TimesheetManagement.API.Controllers
{
    [Route("api/[controller]/[action]")]
    [ApiController]
    [Authorize]
    public class TimesheetController : BaseController
    {
        private readonly ITimesheetService _timesheetService;
        private readonly IMapper _mapper;

        public TimesheetController(ITimesheetService timesheetService, IMapper mapper)
        {
            _timesheetService = timesheetService;
            _mapper = mapper;
        }

        // GET: api/timesheet/getall
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            // Extract user ID and role from JWT token
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            var roleClaim = User.FindFirst(ClaimTypes.Role);
            
            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
            {
                return CustomResult("Invalid user token", HttpStatusCode.Unauthorized);
            }

            // Check if user is Admin
            if (roleClaim != null && roleClaim.Value == "Admin")
            {
                // Admin can see all timesheets
                var timesheets = (await _timesheetService.GetAllAsync()).ToList();
                return CustomResult(timesheets);
            }
            else
            {
                // Regular users can only see their own timesheets
                var timesheets = (await _timesheetService.GetByUserIdAsync(userId)).ToList();
                return CustomResult(timesheets);
            }
        }

        // GET: api/timesheet/getbyid/{id}
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var timesheet = await _timesheetService.GetByIdAsync(id);
            if (timesheet == null)
            {
                return CustomResult("Timesheet not found", HttpStatusCode.NotFound);
            }
            return CustomResult(timesheet);
        }

        // GET: api/timesheet/getbyuserid
        [HttpGet]
        public async Task<IActionResult> GetByUserId()
        {
            // Extract user ID from JWT token
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
            {
                return CustomResult("Invalid user token", HttpStatusCode.Unauthorized);
            }

            var timesheets = (await _timesheetService.GetByUserIdAsync(userId)).ToList();
            return CustomResult(timesheets);
        }

        // GET: api/timesheet/getbydaterange
        [HttpGet]
        public async Task<IActionResult> GetByDateRange(DateTime startDate, DateTime endDate)
        {
            // Extract user ID from JWT token
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
            {
                return CustomResult("Invalid user token", HttpStatusCode.Unauthorized);
            }

            var timesheets = (await _timesheetService.GetByDateRangeAsync(userId, startDate, endDate)).ToList();
            return CustomResult(timesheets);
        }

        // GET: api/timesheet/getbycategory
        [HttpGet]
        public async Task<IActionResult> GetByCategory(Category category)
        {
            // Extract user ID from JWT token
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
            {
                return CustomResult("Invalid user token", HttpStatusCode.Unauthorized);
            }

            var timesheets = (await _timesheetService.GetByCategoryAsync(userId, category)).ToList();
            return CustomResult(timesheets);
        }

        // POST: api/timesheet/create
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] TimesheetDto timesheetDto)
        {
            if (timesheetDto == null)
                return BadRequest("Timesheet data is null");
            if (!ModelState.IsValid)
                return CustomResult(ModelState, HttpStatusCode.BadRequest);
            var (success, error, result) = await _timesheetService.CreateTimesheetAsync(timesheetDto, User);
            if (!success)
                return CustomResult(error, HttpStatusCode.BadRequest);
            return CustomResult(result, HttpStatusCode.Created);
        }

        // PUT: api/timesheet/update/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] TimesheetDto timesheetDto)
        {
            if (timesheetDto == null)
                return BadRequest("Timesheet data is null");
            if (!ModelState.IsValid)
                return CustomResult(ModelState, HttpStatusCode.BadRequest);
            var (success, error, result) = await _timesheetService.UpdateTimesheetAsync(id, timesheetDto, User);
            if (!success)
                return CustomResult(error, HttpStatusCode.BadRequest);
            return CustomResult(result, HttpStatusCode.OK);
        }

        // DELETE: api/timesheet/delete/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var (success, error) = await _timesheetService.DeleteTimesheetAsync(id, User);
            if (!success)
                return CustomResult(error, HttpStatusCode.BadRequest);
            return CustomResult("Timesheet deleted successfully", HttpStatusCode.OK);
        }

        // GET: api/timesheet/getcategories
        [HttpGet]
        public IActionResult GetCategories()
        {
            var categories = Enum.GetValues(typeof(Category))
                .Cast<Category>()
                .Select(c => new { Value = (int)c, Name = c.ToString() })
                .ToList();
            
            return CustomResult(categories);
        }
    }
} 