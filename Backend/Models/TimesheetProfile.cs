using AutoMapper;
using TimesheetManagement.DAL.Domain;
using Timesheet.DTO;

namespace TimesheetManagement.API.Models
{
    public class TimesheetProfile : Profile
    {
        public TimesheetProfile()
        {
            CreateMap<TimesheetManagement.DAL.Domain.Timesheet, Timesheet.DTO.TimesheetDto>().ReverseMap();
        }
    }
} 