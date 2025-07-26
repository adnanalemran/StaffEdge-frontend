using AutoMapper;
using Timesheet.DTO;
using TimesheetManagement.DAL.Domain;

namespace TimesheetManagement.API.Models
{
    public class RoleManagementProfile : Profile
    {
        public RoleManagementProfile()
        {
            // User to role management DTOs
            CreateMap<User, UserWithRoleDetailsDto>()
                .ForMember(dest => dest.RoleName, opt => opt.Ignore()); // Will be set manually in service

            CreateMap<User, UserRoleDto>();
        }
    }
}
