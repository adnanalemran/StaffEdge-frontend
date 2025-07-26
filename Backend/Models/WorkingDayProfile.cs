using AutoMapper;
using TimesheetManagement.DAL.Domain;
using Timesheet.DTO;

namespace TimesheetManagement.API.Models
{
    public class WorkingDayProfile : Profile
    {
        public WorkingDayProfile()
        {
            CreateMap<WorkingDay, WorkingDayDto>().ReverseMap();
            CreateMap<WorkingDayDto, WorkingDay>()
                .ForMember(dest => dest.Id, opt => opt.Ignore())
                .ForMember(dest => dest.CreatedAt, opt => opt.Ignore())
                .ForMember(dest => dest.UpdatedAt, opt => opt.Ignore());
        }
    }
}
