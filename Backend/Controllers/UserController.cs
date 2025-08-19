

using CoreApiResponse;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;
using System.Net;
using System.Security.Cryptography;
using System.Text;
using Timesheet.DTO;
using TimesheetManagement.BLL.Interface;
using TimesheetManagement.DAL.Domain;
using AutoMapper;
using TimesheetManagement.Common;

namespace TimesheetManagement.API.Controllers
{
    [Route("api/[controller]/[action]")]
    [ApiController]
    public class UserController : BaseController
    {
        private readonly IUserService _userService;
        private readonly JwtSettings _jwtSettings;
        private readonly IMapper _mapper;

        public UserController(IUserService userService, IOptions<JwtSettings> jwtSettings, IMapper mapper)
        {
            _userService = userService;
            _jwtSettings = jwtSettings.Value;
            _mapper = mapper;
        }

        // GET: api/user/getall
        [HttpGet]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAll()
        {
            var users = (await _userService.GetAllUsersAsync()).Select(u => _mapper.Map<UserResponseDto>(u)).ToList();
            return CustomResult(users);
        }



        // POST: api/user/getme
        [HttpPost("getme")]
        [Authorize]
        public async Task<IActionResult> GetMe()
        {
            var userIdClaim = User.Claims.FirstOrDefault(c => c.Type == "id" || c.Type.EndsWith("nameidentifier"));
            if (userIdClaim == null)
            return CustomResult("Invalid token", HttpStatusCode.Unauthorized);

            if (!int.TryParse(userIdClaim.Value, out int userId))
            return CustomResult("Invalid user id in token", HttpStatusCode.BadRequest);

            var user = await _userService.GetByIdAsync(userId);
            if (user == null)
            return CustomResult("User not found", HttpStatusCode.NotFound);

            var response = _mapper.Map<UserResponseDto>(user);
            response.Token = string.Empty;
            return CustomResult(response);
        }

        // POST: api/user/register
        [HttpPost]
        public async Task<IActionResult> Register([FromBody] RegisterUserDto dto)
        {
            if (dto == null)
                return BadRequest("User data is null");
            if (!ModelState.IsValid)
                return CustomResult(ModelState, HttpStatusCode.BadRequest);
            var (success, error, user) = await _userService.RegisterUserAsync(dto);
            if (!success)
                return CustomResult(error, HttpStatusCode.BadRequest);
            if (user == null)
                return CustomResult("User creation failed", HttpStatusCode.InternalServerError);
            return CustomResult(new { user.Id, user.Email, user.Name, user.PhotoURL, user.Gender, user.Bio, role = user.UserRole }, HttpStatusCode.Created);
        }

        // POST: api/user/login
        [HttpPost]
        public async Task<IActionResult> Login([FromBody] LoginUserDto dto)
        {
            if (dto == null)
                return BadRequest("Login data is null");
            if (!ModelState.IsValid)
                return CustomResult(ModelState, HttpStatusCode.BadRequest);
            var (success, error, user, token) = await _userService.LoginUserAsync(dto, _jwtSettings);
            if (!success)
                return CustomResult(error, HttpStatusCode.Unauthorized);
            if (user == null || token == null)
                return CustomResult("Login failed", HttpStatusCode.InternalServerError);
            var response = _mapper.Map<UserResponseDto>(user);
            response.Token = token;
            return CustomResult("User login Successful", response);
        }

        // GET: api/user/getbyid/{id}
        [HttpGet("{id}")]
        [Authorize]
        public async Task<IActionResult> GetById(int id)
        {
            var user = await _userService.GetByIdAsync(id);
            if (user == null)
                return CustomResult("User not found", HttpStatusCode.NotFound);

            var response = _mapper.Map<UserResponseDto>(user);
            response.Token = string.Empty; // Not returned here
            return CustomResult(response);
        }

        // PUT: api/user/update/{id}
        [HttpPut("{id}")]
        [Authorize]
        public async Task<IActionResult> Update(int id, [FromBody] RegisterUserDto dto)
        {
            if (dto == null)
                return BadRequest("User data is null");
            if (!ModelState.IsValid)
                return CustomResult(ModelState, HttpStatusCode.BadRequest);
            var (success, error, user) = await _userService.UpdateUserAsync(id, dto);
            if (!success)
                return CustomResult(error, HttpStatusCode.BadRequest);
            if (user == null)
                return CustomResult("User update failed", HttpStatusCode.InternalServerError);
            return CustomResult(new { user.Id, user.Email, user.Name, user.PhotoURL, user.Gender, user.Bio, role = user.UserRole });
        }

        // DELETE: api/user/delete/{id}
        [HttpDelete("{id}")]
        [Authorize]
        public async Task<IActionResult> Delete(int id)
        {
            var (success, error) = await _userService.DeleteUserAsync(id);
            if (!success)
                return CustomResult(error, HttpStatusCode.BadRequest);
            return CustomResult("User deleted successfully", HttpStatusCode.OK);
        }

        // POST: api/user/makeadmin/{id}
        [HttpPost("{id}")]
        public async Task<IActionResult> MakeAdmin(int id)
        {
            var user = await _userService.GetByIdAsync(id);
            if (user == null)
                return CustomResult("User not found", HttpStatusCode.NotFound);

            user.UserRole = TimesheetManagement.DAL.Domain.Role.Admin;
            await _userService.UpdateAsync(user);

            return CustomResult(new { user.Id, user.Email, user.Name, role = user.UserRole }, HttpStatusCode.OK);
        }

        // Simple password hashing for demo (use a stronger method in production)
        private static string HashPassword(string password)
        {
            using var sha = SHA256.Create();
            var bytes = Encoding.UTF8.GetBytes(password);
            var hash = sha.ComputeHash(bytes);
            return Convert.ToBase64String(hash);
        }

        private static bool VerifyPassword(string password, string hashedPassword)
        {
            return HashPassword(password) == hashedPassword;
        }
    }
}
