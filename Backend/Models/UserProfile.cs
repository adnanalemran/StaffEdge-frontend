using AutoMapper;
using TimesheetManagement.DAL.Domain;
using Timesheet.DTO;

namespace TimesheetManagement.API.Models
{
    public class UserProfile : Profile
    {
        public UserProfile()
        {
            CreateMap<User, UserResponseDto>()
                .ForMember(dest => dest.Role, opt => opt.MapFrom(src => src.UserRole))
                .ReverseMap()
                .ForMember(dest => dest.UserRole, opt => opt.MapFrom(src => src.Role));
            
            CreateMap<User, RegisterUserDto>().ReverseMap();
        }
    }
} 