using Backend.Interface.Manager;
using CoreApiResponse;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System.Net;

namespace Backend.Controllers
{
    [Route("api/[controller]/[action]")]
    [ApiController]
    public class UserController : BaseController
    {
        IUserManager _userManager;

        public UserController(IUserManager UserManager)
        {
            _userManager = UserManager;
        }


        [HttpGet]
        public IActionResult GetAll() {
            var users = _userManager.GetAll().ToList();
            return CustomResult(users);
        
        }

        //register user
        [HttpPost]
        public IActionResult Register([FromBody] Models.User user)
        {
            if (user == null)
            {
                return BadRequest("User data is null");
            }
            _userManager.Add(user);
            return CustomResult(user, HttpStatusCode.Created);
        }

    }
}
