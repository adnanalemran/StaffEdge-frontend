

using CoreApiResponse;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;
using System.Net;
using System.Security.Cryptography;
using System.Text;
using TimesheetManagement.API.Models;
using TimesheetManagement.BLL.Interface.Manager;
using TimesheetManagement.DAL.Domain;

namespace TimesheetManagement.API.Controllers
{
    [Route("api/[controller]/[action]")]
    [ApiController]
    public class UserController : BaseController
    {
        private readonly IUserManager _userManager;
        private readonly JwtSettings _jwtSettings;

        public UserController(IUserManager userManager, IOptions<JwtSettings> jwtSettings)
        {
            _userManager = userManager;
            _jwtSettings = jwtSettings.Value;
        }

        // GET: api/user/getall
        [HttpGet]
        [Authorize]
        public IActionResult GetAll()
        {
            var users = _userManager.GetAllUsers().Select(u => new UserResponseDto
            {
                Id = u.Id,
                Email = u.Email,
                Name = u.Name,
                PhotoURL = u.PhotoURL,
                Gender = u.Gender,
                Bio = u.Bio,
                Role = u.UserRole,
                Token = string.Empty // Not returned here
            }).ToList();
            return CustomResult(users);
        }

        // POST: api/user/register
        [HttpPost]
        public IActionResult Register([FromBody] RegisterUserDto dto)
        {
            if (dto == null)
                return BadRequest("User data is null");

            if (!ModelState.IsValid)
                return CustomResult(ModelState, HttpStatusCode.BadRequest);

            if (string.IsNullOrWhiteSpace(dto.Password))
                return CustomResult("Password is required", HttpStatusCode.BadRequest);

            if (_userManager.EmailExists(dto.Email))
                return CustomResult("Email already exists", HttpStatusCode.BadRequest);

            var user = new User
            {
                Email = dto.Email,
                Password = HashPassword(dto.Password),
                Name = dto.Name,
                PhotoURL = dto.PhotoURL,
                Gender = dto.Gender,
                Bio = dto.Bio
            };
            _userManager.Add(user);
            return CustomResult(new { user.Id, user.Email, user.Name, user.PhotoURL, user.Gender, user.Bio, role = user.UserRole }, HttpStatusCode.Created);
        }

        // POST: api/user/login
        [HttpPost]
        public IActionResult Login([FromBody] LoginUserDto dto)
        {
            if (dto == null)
                return BadRequest("Login data is null");

            if (!ModelState.IsValid)
                return CustomResult(ModelState, HttpStatusCode.BadRequest);

            var user = _userManager.GetByEmail(dto.Email);
            if (user == null || !VerifyPassword(dto.Password, user.Password))
                return CustomResult("Invalid email or password", HttpStatusCode.Unauthorized);

            var token = JwtTokenHelper.GenerateToken(user, _jwtSettings);
            var response = new UserResponseDto
            {
                Id = user.Id,
                Email = user.Email,
                Name = user.Name,
                PhotoURL = user.PhotoURL,
                Gender = user.Gender,
                Bio = user.Bio,
                Role = user.UserRole,
                Token = token
            };
            return CustomResult(response);
        }

        // GET: api/user/getbyid/{id}
        [HttpGet("{id}")]
        [Authorize]
        public IActionResult GetById(int id)
        {
            var user = _userManager.GetById(id);
            if (user == null)
                return CustomResult("User not found", HttpStatusCode.NotFound);

            var response = new UserResponseDto
            {
                Id = user.Id,
                Email = user.Email,
                Name = user.Name,
                PhotoURL = user.PhotoURL,
                Gender = user.Gender,
                Bio = user.Bio,
                Role = user.UserRole,
                Token = string.Empty // Not returned here
            };
            return CustomResult(response);
        }

        // PUT: api/user/update/{id}
        [HttpPut("{id}")]
        [Authorize]
        public IActionResult Update(int id, [FromBody] RegisterUserDto dto)
        {
            if (dto == null)
                return BadRequest("User data is null");

            if (!ModelState.IsValid)
                return CustomResult(ModelState, HttpStatusCode.BadRequest);

            var existingUser = _userManager.GetById(id);
            if (existingUser == null)
                return CustomResult("User not found", HttpStatusCode.NotFound);

            // Check if email is being changed and if it already exists
            if (dto.Email != existingUser.Email && _userManager.EmailExists(dto.Email))
                return CustomResult("Email already exists", HttpStatusCode.BadRequest);

            existingUser.Email = dto.Email;
            existingUser.Name = dto.Name;
            existingUser.PhotoURL = dto.PhotoURL;
            existingUser.Gender = dto.Gender;
            existingUser.Bio = dto.Bio;

            // Only update password if provided
            if (!string.IsNullOrEmpty(dto.Password))
            {
                existingUser.Password = HashPassword(dto.Password);
            }

            _userManager.Update(existingUser);
            return CustomResult(new { existingUser.Id, existingUser.Email, existingUser.Name, existingUser.PhotoURL, existingUser.Gender, existingUser.Bio, role = existingUser.UserRole });
        }

        // DELETE: api/user/delete/{id}
        [HttpDelete("{id}")]
        [Authorize]
        public IActionResult Delete(int id)
        {
            var user = _userManager.GetById(id);
            if (user == null)
                return CustomResult("User not found", HttpStatusCode.NotFound);

            _userManager.Delete(user);
            return CustomResult("User deleted successfully", HttpStatusCode.OK);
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
