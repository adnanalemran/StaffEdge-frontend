using AutoMapper;
using Timesheet.DTO;
using TimesheetManagement.DAL.Domain;

namespace Backend.Models
{
    public class LeaveProfile : Profile
    {
        public LeaveProfile()
        {
            CreateMap<Leave, LeaveDto>()
                .ForMember(dest => dest.Id, opt => opt.MapFrom(src => src.Id))
                .ForMember(dest => dest.Name, opt => opt.MapFrom(src => src.Name))
                .ForMember(dest => dest.Description, opt => opt.MapFrom(src => src.Description))
                .ForMember(dest => dest.AllowedDays, opt => opt.MapFrom(src => src.AllowedDays))
                .ForMember(dest => dest.IsActive, opt => opt.MapFrom(src => src.IsActive))
                .ForMember(dest => dest.IsCarryForward, opt => opt.MapFrom(src => src.IsCarryForward))
                .ForMember(dest => dest.MaxCarryForwardDays, opt => opt.MapFrom(src => src.MaxCarryForwardDays))
                .ForMember(dest => dest.Color, opt => opt.MapFrom(src => src.Color))
                .ForMember(dest => dest.CreatedDate, opt => opt.MapFrom(src => src.CreatedDate))
                .ForMember(dest => dest.LastUpdated, opt => opt.MapFrom(src => src.LastUpdated));

            CreateMap<CreateLeaveDto, Leave>()
                .ForMember(dest => dest.Name, opt => opt.MapFrom(src => src.Name))
                .ForMember(dest => dest.Description, opt => opt.MapFrom(src => src.Description))
                .ForMember(dest => dest.AllowedDays, opt => opt.MapFrom(src => src.AllowedDays))
                .ForMember(dest => dest.IsActive, opt => opt.MapFrom(src => true)) // Default to active
                .ForMember(dest => dest.IsCarryForward, opt => opt.MapFrom(src => src.IsCarryForward))
                .ForMember(dest => dest.MaxCarryForwardDays, opt => opt.MapFrom(src => src.MaxCarryForwardDays))
                .ForMember(dest => dest.Color, opt => opt.MapFrom(src => src.Color))
                .ForMember(dest => dest.Id, opt => opt.Ignore())
                .ForMember(dest => dest.CreatedDate, opt => opt.Ignore())
                .ForMember(dest => dest.LastUpdated, opt => opt.Ignore());

            CreateMap<UpdateLeaveDto, Leave>()
                .ForMember(dest => dest.Name, opt => opt.MapFrom(src => src.Name))
                .ForMember(dest => dest.Description, opt => opt.MapFrom(src => src.Description))
                .ForMember(dest => dest.AllowedDays, opt => opt.MapFrom(src => src.AllowedDays))
                .ForMember(dest => dest.IsActive, opt => opt.MapFrom(src => src.IsActive))
                .ForMember(dest => dest.IsCarryForward, opt => opt.MapFrom(src => src.IsCarryForward))
                .ForMember(dest => dest.MaxCarryForwardDays, opt => opt.MapFrom(src => src.MaxCarryForwardDays))
                .ForMember(dest => dest.Color, opt => opt.MapFrom(src => src.Color))
                .ForMember(dest => dest.Id, opt => opt.Ignore())
                .ForMember(dest => dest.CreatedDate, opt => opt.Ignore())
                .ForMember(dest => dest.LastUpdated, opt => opt.Ignore());
        }
    }
}
