using AutoMapper;
using TimesheetManagement.BLL.Interface;
using TimesheetManagement.DAL.Interface;
using Timesheet.DTO;
using TimesheetManagement.DAL.Domain;

namespace TimesheetManagement.BLL.Services
{
    public class HolidayService : IHolidayService
    {
        private readonly IHolidayRepository _holidayRepository;
        private readonly IMapper _mapper;

        public HolidayService(IHolidayRepository holidayRepository, IMapper mapper)
        {
            _holidayRepository = holidayRepository;
            _mapper = mapper;
        }

        public async Task<IEnumerable<HolidayDto>> GetAllHolidaysAsync()
        {
            var holidays = await _holidayRepository.GetAllHolidaysAsync();
            return _mapper.Map<IEnumerable<HolidayDto>>(holidays);
        }

        public async Task<IEnumerable<HolidayDto>> GetActiveHolidaysAsync()
        {
            var holidays = await _holidayRepository.GetActiveHolidaysAsync();
            return _mapper.Map<IEnumerable<HolidayDto>>(holidays);
        }

        public async Task<HolidayDto?> GetHolidayByIdAsync(int id)
        {
            var holiday = await _holidayRepository.GetHolidayByIdAsync(id);
            return holiday != null ? _mapper.Map<HolidayDto>(holiday) : null;
        }

        public async Task<IEnumerable<HolidayDto>> GetHolidaysByDateRangeAsync(DateTime startDate, DateTime endDate)
        {
            var holidays = await _holidayRepository.GetHolidaysByDateRangeAsync(startDate, endDate);
            return _mapper.Map<IEnumerable<HolidayDto>>(holidays);
        }

        public async Task<IEnumerable<HolidayDto>> GetHolidaysByTypeAsync(string type)
        {
            var holidays = await _holidayRepository.GetHolidaysByTypeAsync(type);
            return _mapper.Map<IEnumerable<HolidayDto>>(holidays);
        }

        public async Task<HolidayDto> CreateHolidayAsync(CreateHolidayDto createHolidayDto)
        {
            // Check if holiday already exists
            var exists = await _holidayRepository.HolidayExistsAsync(createHolidayDto.Date, createHolidayDto.Name);
            if (exists)
            {
                throw new InvalidOperationException("A holiday with the same name or date already exists.");
            }

            var holiday = _mapper.Map<Holiday>(createHolidayDto);
            var createdHoliday = await _holidayRepository.CreateHolidayAsync(holiday);
            return _mapper.Map<HolidayDto>(createdHoliday);
        }

        public async Task<HolidayDto> UpdateHolidayAsync(int id, UpdateHolidayDto updateHolidayDto)
        {
            var existingHoliday = await _holidayRepository.GetHolidayByIdAsync(id);
            if (existingHoliday == null)
            {
                throw new ArgumentException("Holiday not found");
            }

            // Check if another holiday exists with same name or date (excluding current holiday)
            var exists = await _holidayRepository.HolidayExistsAsync(updateHolidayDto.Date, updateHolidayDto.Name);
            if (exists && (existingHoliday.Date.Date != updateHolidayDto.Date.Date || existingHoliday.Name.ToLower() != updateHolidayDto.Name.ToLower()))
            {
                throw new InvalidOperationException("A holiday with the same name or date already exists.");
            }

            _mapper.Map(updateHolidayDto, existingHoliday);
            existingHoliday.Id = id; // Ensure ID is preserved

            var updatedHoliday = await _holidayRepository.UpdateHolidayAsync(existingHoliday);
            return _mapper.Map<HolidayDto>(updatedHoliday);
        }

        public async Task<bool> DeleteHolidayAsync(int id)
        {
            return await _holidayRepository.DeleteHolidayAsync(id);
        }

        public async Task<bool> ToggleHolidayStatusAsync(int id, bool isActive)
        {
            return await _holidayRepository.ToggleHolidayStatusAsync(id, isActive);
        }

        public async Task<bool> HolidayExistsAsync(DateTime date, string name)
        {
            return await _holidayRepository.HolidayExistsAsync(date, name);
        }
    }
}
