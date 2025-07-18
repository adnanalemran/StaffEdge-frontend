
using CoreApiResponse;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System.Net;
using System.Security.Claims;
using TimesheetManagement.API.Models;
using TimesheetManagement.BLL.Interface.Manager;
using TimesheetManagement.DAL.Domain;

namespace TimesheetManagement.API.Controllers
{
    [Route("api/[controller]/[action]")]
    [ApiController]
    [Authorize]
    public class TimesheetController : BaseController
    {
        private readonly ITimesheetManager _timesheetManager;

        public TimesheetController(ITimesheetManager timesheetManager)
        {
            _timesheetManager = timesheetManager;
        }

        // GET: api/timesheet/getall
        [HttpGet]
        public IActionResult GetAll()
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
                var timesheets = _timesheetManager.GetAll().ToList();
                return CustomResult(timesheets);
            }
            else
            {
                // Regular users can only see their own timesheets
                var timesheets = _timesheetManager.GetByUserId(userId).ToList();
                return CustomResult(timesheets);
            }
        }

        // GET: api/timesheet/getbyid/{id}
        [HttpGet("{id}")]
        public IActionResult GetById(int id)
        {
            var timesheet = _timesheetManager.GetById(id);
            if (timesheet == null)
            {
                return CustomResult("Timesheet not found", HttpStatusCode.NotFound);
            }
            return CustomResult(timesheet);
        }

        // GET: api/timesheet/getbyuserid
        [HttpGet]
        public IActionResult GetByUserId()
        {
            // Extract user ID from JWT token
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
            {
                return CustomResult("Invalid user token", HttpStatusCode.Unauthorized);
            }

            var timesheets = _timesheetManager.GetByUserId(userId).ToList();
            return CustomResult(timesheets);
        }

        // GET: api/timesheet/getbydaterange
        [HttpGet]
        public IActionResult GetByDateRange(DateTime startDate, DateTime endDate)
        {
            // Extract user ID from JWT token
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
            {
                return CustomResult("Invalid user token", HttpStatusCode.Unauthorized);
            }

            var timesheets = _timesheetManager.GetByDateRange(userId, startDate, endDate).ToList();
            return CustomResult(timesheets);
        }

        // GET: api/timesheet/getbycategory
        [HttpGet]
        public IActionResult GetByCategory(Category category)
        {
            // Extract user ID from JWT token
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
            {
                return CustomResult("Invalid user token", HttpStatusCode.Unauthorized);
            }

            var timesheets = _timesheetManager.GetByCategory(userId, category).ToList();
            return CustomResult(timesheets);
        }

        // POST: api/timesheet/create
        [HttpPost]
        public IActionResult Create([FromBody] TimesheetDto timesheetDto)
        {
            if (timesheetDto == null)
            {
                return BadRequest("Timesheet data is null");
            }

            if (!ModelState.IsValid)
            {
                // Return detailed validation errors
                return CustomResult(ModelState, HttpStatusCode.BadRequest);
            }

            // Extract user ID from JWT token
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
            {
                return CustomResult("Invalid user token", HttpStatusCode.Unauthorized);
            }

            // Handle Absent category logic
            if (timesheetDto.Category == Category.Absent)
            {
                timesheetDto.WorkingHours = 0;
                if (string.IsNullOrWhiteSpace(timesheetDto.Task))
                {
                    timesheetDto.Task = "Absent";
                }
            }

            // Create Timesheet entity from DTO
            var timesheet = new Timesheet
            {
                Date = timesheetDto.Date,
                WorkingHours = timesheetDto.WorkingHours,
                Task = timesheetDto.Task,
                Comment = timesheetDto.Comment,
                Category = timesheetDto.Category,
                UserId = userId,
                CreatedDate = DateTime.Now
            };

            _timesheetManager.Add(timesheet);
            return CustomResult(timesheet, HttpStatusCode.Created);
        }

        // PUT: api/timesheet/update/{id}
        [HttpPut("{id}")]
        public IActionResult Update(int id, [FromBody] TimesheetDto timesheetDto)
        {
            if (timesheetDto == null)
            {
                return BadRequest("Timesheet data is null");
            }

            var existingTimesheet = _timesheetManager.GetById(id);
            if (existingTimesheet == null)
            {
                return CustomResult("Timesheet not found", HttpStatusCode.NotFound);
            }

            // Extract user ID and role from JWT token
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            var roleClaim = User.FindFirst(ClaimTypes.Role);
            
            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
            {
                return CustomResult("Invalid user token", HttpStatusCode.Unauthorized);
            }

            // Check if user is Admin or the owner of the timesheet
            if (roleClaim != null && roleClaim.Value == "Admin")
            {
                // Admin can edit any timesheet
            }
            else if (existingTimesheet.UserId != userId)
            {
                return CustomResult("You can only update your own timesheets", HttpStatusCode.Forbidden);
            }

            // Handle Absent category logic
            if (timesheetDto.Category == Category.Absent)
            {
                timesheetDto.WorkingHours = 0;
                if (string.IsNullOrWhiteSpace(timesheetDto.Task))
                {
                    timesheetDto.Task = "Absent";
                }
            }

            if (!ModelState.IsValid)
            {
                // Return detailed validation errors
                return CustomResult(ModelState, HttpStatusCode.BadRequest);
            }

            // Update the existing timesheet
            existingTimesheet.Date = timesheetDto.Date;
            existingTimesheet.WorkingHours = timesheetDto.WorkingHours;
            existingTimesheet.Task = timesheetDto.Task;
            existingTimesheet.Comment = timesheetDto.Comment;
            existingTimesheet.Category = timesheetDto.Category;
            existingTimesheet.UpdatedDate = DateTime.Now;

            _timesheetManager.Update(existingTimesheet);
            return CustomResult(existingTimesheet, HttpStatusCode.OK);
        }

        // DELETE: api/timesheet/delete/{id}
        [HttpDelete("{id}")]
        public IActionResult Delete(int id)
        {
            var timesheet = _timesheetManager.GetById(id);
            if (timesheet == null)
            {
                return CustomResult("Timesheet not found", HttpStatusCode.NotFound);
            }

            // Extract user ID and role from JWT token
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            var roleClaim = User.FindFirst(ClaimTypes.Role);
            
            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
            {
                return CustomResult("Invalid user token", HttpStatusCode.Unauthorized);
            }

            // Check if user is Admin or the owner of the timesheet
            if (roleClaim != null && roleClaim.Value == "Admin")
            {
                // Admin can delete any timesheet
            }
            else if (timesheet.UserId != userId)
            {
                return CustomResult("You can only delete your own timesheets", HttpStatusCode.Forbidden);
            }

            _timesheetManager.Delete(timesheet);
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