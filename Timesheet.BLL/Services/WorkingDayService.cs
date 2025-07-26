using AutoMapper;
using EF.Core.Repository.Manager;
using Timesheet.DTO;
using TimesheetManagement.BLL.Interface;
using TimesheetManagement.DAL.Domain;
using TimesheetManagement.DAL.Interface;

namespace TimesheetManagement.BLL.Services
{
    public class WorkingDayService : CommonManager<WorkingDay>, IWorkingDayService
    {
        private readonly IWorkingDayRepository _workingDayRepository;
        private readonly IMapper _mapper;

        public WorkingDayService(IWorkingDayRepository workingDayRepository, IMapper mapper) : base(workingDayRepository)
        {
            _workingDayRepository = workingDayRepository;
            _mapper = mapper;
        }

        public async Task<IEnumerable<WorkingDay>> GetAllAsync()
        {
            return await Task.FromResult(_workingDayRepository.GetAll().OrderBy(x => GetDayOrder(x.DayOfWeek)));
        }

        public async Task<WorkingDay?> GetByIdAsync(int id)
        {
            return await Task.FromResult(_workingDayRepository.GetFirstOrDefault(x => x.Id == id));
        }

        public async Task<WorkingDay?> GetByDayOfWeekAsync(string dayOfWeek)
        {
            return await _workingDayRepository.GetByDayOfWeekAsync(dayOfWeek);
        }

        public async Task<WorkingDay> CreateAsync(WorkingDayDto dto)
        {
            var workingDay = _mapper.Map<WorkingDay>(dto);
            workingDay.CreatedAt = DateTime.UtcNow;
            workingDay.UpdatedAt = DateTime.UtcNow;
            await _workingDayRepository.AddAsync(workingDay);
            return workingDay;
        }

        public async Task<WorkingDay?> UpdateAsync(int id, WorkingDayDto dto)
        {
            var existingWorkingDay = _workingDayRepository.GetFirstOrDefault(x => x.Id == id);
            if (existingWorkingDay == null) return null;

            _mapper.Map(dto, existingWorkingDay);
            existingWorkingDay.UpdatedAt = DateTime.UtcNow;
            await _workingDayRepository.UpdateAsync(existingWorkingDay);
            return existingWorkingDay;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var workingDay = _workingDayRepository.GetFirstOrDefault(x => x.Id == id);
            if (workingDay == null) return false;

            await _workingDayRepository.DeleteAsync(workingDay);
            return true;
        }

        public async Task<WorkingDayResponseDto> GetWorkingDaysAsync()
        {
            var allWorkingDays = await _workingDayRepository.GetAllAsync();
            var workingDaysDto = _mapper.Map<List<WorkingDayDto>>(allWorkingDays);
            
            var selectedWorkingDays = allWorkingDays
                .Where(x => x.IsWorkingDay)
                .Select(x => x.DayOfWeek)
                .ToList();

            return new WorkingDayResponseDto
            {
                WorkingDays = workingDaysDto,
                SelectedWorkingDays = selectedWorkingDays
            };
        }

        public async Task<bool> UpdateWorkingDaysAsync(UpdateWorkingDaysDto dto)
        {
            try
            {
                await _workingDayRepository.UpdateWorkingDaysAsync(dto.WorkingDays);
                return true;
            }
            catch
            {
                return false;
            }
        }

        public async Task<bool> InitializeDefaultWorkingDaysAsync()
        {
            try
            {
                var allDays = new List<string> { "Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat" };
                var defaultWorkingDays = new List<string> { "Mon", "Tue", "Wed", "Thu", "Fri" }; // Monday to Friday as default

                var existingDays = await _workingDayRepository.GetAllAsync();
                
                if (!existingDays.Any())
                {
                    await _workingDayRepository.UpdateWorkingDaysAsync(defaultWorkingDays);
                }
                
                return true;
            }
            catch
            {
                return false;
            }
        }

        private static int GetDayOrder(string dayOfWeek)
        {
            return dayOfWeek switch
            {
                "Sun" => 0,
                "Mon" => 1,
                "Tue" => 2,
                "Wed" => 3,
                "Thu" => 4,
                "Fri" => 5,
                "Sat" => 6,
                _ => 7
            };
        }
    }
}
