#nullable enable
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace Timesheet.DTO
{
    public class WorkingDayDto
    {
        public int Id { get; set; }
        
        [Required(ErrorMessage = "Day of week is required")]
        public string DayOfWeek { get; set; } = string.Empty;
        
        public bool IsWorkingDay { get; set; } = true;
        
        public DateTime CreatedAt { get; set; }
        
        public DateTime UpdatedAt { get; set; }
    }

    public class UpdateWorkingDaysDto
    {
        [Required(ErrorMessage = "Working days list is required")]
        public List<string> WorkingDays { get; set; } = new List<string>();
    }

    public class WorkingDayResponseDto
    {
        public List<WorkingDayDto> WorkingDays { get; set; } = new List<WorkingDayDto>();
        public List<string> SelectedWorkingDays { get; set; } = new List<string>();
    }
}
