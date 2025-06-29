using Backend.Interface.Manager;
using Backend.Models;
using CoreApiResponse;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System.Net;

namespace Backend.Controllers
{
    [Route("api/[controller]/[action]")]
    [ApiController]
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
            var timesheets = _timesheetManager.GetAll().ToList();
            return CustomResult(timesheets);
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

        // GET: api/timesheet/getbyuserid/{userId}
        [HttpGet("{userId}")]
        public IActionResult GetByUserId(int userId)
        {
            var timesheets = _timesheetManager.GetByUserId(userId).ToList();
            return CustomResult(timesheets);
        }

        // GET: api/timesheet/getbydaterange
        [HttpGet]
        public IActionResult GetByDateRange(int userId, DateTime startDate, DateTime endDate)
        {
            var timesheets = _timesheetManager.GetByDateRange(userId, startDate, endDate).ToList();
            return CustomResult(timesheets);
        }

        // GET: api/timesheet/getbycategory
        [HttpGet]
        public IActionResult GetByCategory(int userId, Category category)
        {
            var timesheets = _timesheetManager.GetByCategory(userId, category).ToList();
            return CustomResult(timesheets);
        }

        // POST: api/timesheet/create
        [HttpPost]
        public IActionResult Create([FromBody] Timesheet timesheet)
        {
            if (timesheet == null)
            {
                return BadRequest("Timesheet data is null");
            }

            if (!ModelState.IsValid)
            {
                // Return detailed validation errors
                return CustomResult(ModelState, HttpStatusCode.BadRequest);
            }

            // Check if user exists
            if (timesheet.UserId <= 0)
            {
                return CustomResult("UserId is required and must be valid.", HttpStatusCode.BadRequest);
            }

            // Optionally: check if user exists in DB (requires IUserManager)
            // If you want to inject IUserManager, you can check here

            _timesheetManager.Add(timesheet);
            return CustomResult(timesheet, HttpStatusCode.Created);
        }

        // PUT: api/timesheet/update/{id}
        [HttpPut("{id}")]
        public IActionResult Update(int id, [FromBody] Timesheet timesheet)
        {
            if (timesheet == null)
            {
                return BadRequest("Timesheet data is null");
            }

            if (id != timesheet.Id)
            {
                return BadRequest("ID mismatch");
            }

            var existingTimesheet = _timesheetManager.GetById(id);
            if (existingTimesheet == null)
            {
                return CustomResult("Timesheet not found", HttpStatusCode.NotFound);
            }

            if (!ModelState.IsValid)
            {
                // Return detailed validation errors
                return CustomResult(ModelState, HttpStatusCode.BadRequest);
            }

            timesheet.UpdatedDate = DateTime.Now;
            _timesheetManager.Update(timesheet);
            return CustomResult(timesheet, HttpStatusCode.OK);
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