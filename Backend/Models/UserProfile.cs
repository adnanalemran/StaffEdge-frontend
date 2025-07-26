using AutoMapper;
using TimesheetManagement.DAL.Domain;
using Timesheet.DTO;

namespace TimesheetManagement.API.Models
{
    public class UserProfile : Profile
    {
        public UserProfile()
        {
            CreateMap<User, UserResponseDto>().ReverseMap();
            CreateMap<User, RegisterUserDto>().ReverseMap();
            
            // Role Management mappings
            CreateMap<User, UserRoleDto>().ReverseMap();
            CreateMap<User, UserWithRoleDetailsDto>()
                .ForMember(dest => dest.RoleName, opt => opt.Ignore())
                .ForMember(dest => dest.LastUpdated, opt => opt.MapFrom(src => DateTime.Now))
                .ReverseMap();
        }
    }
} 