using AutoMapper;
using TimesheetManagement.BLL.Interface;
using TimesheetManagement.DAL.Interface;
using Timesheet.DTO;
using TimesheetManagement.DAL.Domain;

namespace TimesheetManagement.BLL.Services
{
    public class LeaveService : ILeaveService
    {
        private readonly ILeaveRepository _leaveRepository;
        private readonly IMapper _mapper;

        public LeaveService(ILeaveRepository leaveRepository, IMapper mapper)
        {
            _leaveRepository = leaveRepository;
            _mapper = mapper;
        }

        public async Task<IEnumerable<LeaveDto>> GetAllLeavesAsync()
        {
            var leaves = await _leaveRepository.GetAllLeavesAsync();
            return _mapper.Map<IEnumerable<LeaveDto>>(leaves);
        }

        public async Task<IEnumerable<LeaveDto>> GetActiveLeavesAsync()
        {
            var leaves = await _leaveRepository.GetActiveLeavesAsync();
            return _mapper.Map<IEnumerable<LeaveDto>>(leaves);
        }

        public async Task<LeaveDto?> GetLeaveByIdAsync(int id)
        {
            var leave = await _leaveRepository.GetLeaveByIdAsync(id);
            return leave != null ? _mapper.Map<LeaveDto>(leave) : null;
        }

        public async Task<LeaveDto> CreateLeaveAsync(CreateLeaveDto createLeaveDto)
        {
            // Check if leave already exists
            var exists = await _leaveRepository.LeaveExistsAsync(createLeaveDto.Name);
            if (exists)
            {
                throw new InvalidOperationException("A leave category with the same name already exists.");
            }

            var leave = _mapper.Map<Leave>(createLeaveDto);
            var createdLeave = await _leaveRepository.CreateLeaveAsync(leave);
            return _mapper.Map<LeaveDto>(createdLeave);
        }

        public async Task<LeaveDto> UpdateLeaveAsync(int id, UpdateLeaveDto updateLeaveDto)
        {
            var existingLeave = await _leaveRepository.GetLeaveByIdAsync(id);
            if (existingLeave == null)
            {
                throw new ArgumentException("Leave category not found");
            }

            // Check if another leave exists with same name (excluding current leave)
            var exists = await _leaveRepository.LeaveExistsAsync(updateLeaveDto.Name);
            if (exists && existingLeave.Name.ToLower() != updateLeaveDto.Name.ToLower())
            {
                throw new InvalidOperationException("A leave category with the same name already exists.");
            }

            _mapper.Map(updateLeaveDto, existingLeave);
            existingLeave.Id = id; // Ensure ID is preserved

            var updatedLeave = await _leaveRepository.UpdateLeaveAsync(existingLeave);
            return _mapper.Map<LeaveDto>(updatedLeave);
        }

        public async Task<bool> DeleteLeaveAsync(int id)
        {
            return await _leaveRepository.DeleteLeaveAsync(id);
        }

        public async Task<bool> ToggleLeaveStatusAsync(int id, bool isActive)
        {
            return await _leaveRepository.ToggleLeaveStatusAsync(id, isActive);
        }

        public async Task<bool> LeaveExistsAsync(string name)
        {
            return await _leaveRepository.LeaveExistsAsync(name);
        }
    }
}
