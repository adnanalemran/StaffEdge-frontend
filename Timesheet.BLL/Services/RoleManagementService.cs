using AutoMapper;
using Timesheet.DTO;
using TimesheetManagement.BLL.Interface;
using TimesheetManagement.DAL.Domain;
using TimesheetManagement.DAL.Interface;

namespace TimesheetManagement.BLL.Services
{
    public class RoleManagementService : IRoleManagementService
    {
        private readonly IRoleManagementRepository _roleRepository;
        private readonly IMapper _mapper;

        public RoleManagementService(IRoleManagementRepository roleRepository, IMapper mapper)
        {
            _roleRepository = roleRepository;
            _mapper = mapper;
        }

        public async Task<List<UserWithRoleDetailsDto>> GetAllUsersWithRolesAsync()
        {
            var users = await _roleRepository.GetAllUsersWithRolesAsync();
            var userDtos = _mapper.Map<List<UserWithRoleDetailsDto>>(users);

            // Add role name details
            foreach (var userDto in userDtos)
            {
                userDto.RoleName = GetRoleName(userDto.UserRole);
            }

            return userDtos;
        }

        public async Task<UserWithRoleDetailsDto?> GetUserByIdAsync(int userId)
        {
            var user = await _roleRepository.GetUserByIdAsync(userId);
            if (user == null)
                return null;

            var userDto = _mapper.Map<UserWithRoleDetailsDto>(user);
            userDto.RoleName = GetRoleName(userDto.UserRole);
            return userDto;
        }

        public async Task<RoleChangeResponseDto> ChangeUserRoleAsync(ChangeUserRoleDto request)
        {
            var response = new RoleChangeResponseDto();

            try
            {
                var user = await _roleRepository.GetUserByIdAsync(request.UserId);
                if (user == null)
                {
                    response.Success = false;
                    response.Message = "User not found.";
                    response.Errors.Add($"User with ID {request.UserId} does not exist.");
                    return response;
                }

                var success = await _roleRepository.ChangeUserRoleAsync(request.UserId, request.NewRole);
                if (success)
                {
                    // Get updated user
                    var updatedUser = await _roleRepository.GetUserByIdAsync(request.UserId);
                    var updatedUserDto = _mapper.Map<UserRoleDto>(updatedUser);

                    response.Success = true;
                    response.Message = $"User role successfully changed to {GetRoleName(request.NewRole)}.";
                    response.UpdatedUsers.Add(updatedUserDto);
                }
                else
                {
                    response.Success = false;
                    response.Message = "Failed to change user role.";
                    response.Errors.Add("Database update failed.");
                }
            }
            catch (Exception ex)
            {
                response.Success = false;
                response.Message = "An error occurred while changing user role.";
                response.Errors.Add(ex.Message);
            }

            return response;
        }

        public async Task<RoleChangeResponseDto> BulkChangeUserRolesAsync(BulkRoleChangeDto request)
        {
            var response = new RoleChangeResponseDto();

            try
            {
                var success = await _roleRepository.BulkChangeUserRolesAsync(request.UserIds, request.NewRole);
                if (success)
                {
                    // Get updated users
                    var updatedUsers = new List<UserRoleDto>();
                    foreach (var userId in request.UserIds)
                    {
                        var user = await _roleRepository.GetUserByIdAsync(userId);
                        if (user != null)
                        {
                            updatedUsers.Add(_mapper.Map<UserRoleDto>(user));
                        }
                    }

                    response.Success = true;
                    response.Message = $"Successfully changed role for {updatedUsers.Count} users to {GetRoleName(request.NewRole)}.";
                    response.UpdatedUsers = updatedUsers;
                }
                else
                {
                    response.Success = false;
                    response.Message = "Failed to change user roles.";
                    response.Errors.Add("Bulk update operation failed.");
                }
            }
            catch (Exception ex)
            {
                response.Success = false;
                response.Message = "An error occurred during bulk role change.";
                response.Errors.Add(ex.Message);
            }

            return response;
        }

        public async Task<List<UserRoleDto>> GetUsersByRoleAsync(Role role)
        {
            var users = await _roleRepository.GetUsersByRoleAsync(role);
            return _mapper.Map<List<UserRoleDto>>(users);
        }

        public async Task<Dictionary<string, int>> GetRoleStatisticsAsync()
        {
            var roleCounts = await _roleRepository.GetRoleCountsAsync();
            var statistics = new Dictionary<string, int>();

            foreach (var roleCount in roleCounts)
            {
                statistics[GetRoleName(roleCount.Key)] = roleCount.Value;
            }

            return statistics;
        }

        public async Task<List<RoleDto>> GetAvailableRolesAsync()
        {
            var roles = new List<RoleDto>();
            
            foreach (Role role in Enum.GetValues<Role>())
            {
                roles.Add(new RoleDto
                {
                    RoleId = (int)role,
                    RoleName = GetRoleName(role),
                    Description = GetRoleDescription(role)
                });
            }

            return await Task.FromResult(roles);
        }

        public async Task<List<UserWithRoleDetailsDto>> SearchUsersAsync(string searchTerm)
        {
            var users = await _roleRepository.SearchUsersAsync(searchTerm);
            var userDtos = _mapper.Map<List<UserWithRoleDetailsDto>>(users);

            foreach (var userDto in userDtos)
            {
                userDto.RoleName = GetRoleName(userDto.UserRole);
            }

            return userDtos;
        }

        public async Task<bool> ValidateRoleChangePermissionAsync(int adminUserId, Role targetRole)
        {
            return await _roleRepository.ValidateRoleChangePermissionAsync(adminUserId, targetRole);
        }

        private string GetRoleName(Role role)
        {
            return role switch
            {
                Role.Admin => "Administrator",
                Role.Manager => "Manager",
                Role.User => "User",
                _ => "Unknown"
            };
        }

        private string GetRoleDescription(Role role)
        {
            return role switch
            {
                Role.Admin => "Full system access with administrative privileges",
                Role.Manager => "Management access with team oversight privileges",
                Role.User => "Standard user with basic system access",
                _ => "Unknown role"
            };
        }
    }
}
