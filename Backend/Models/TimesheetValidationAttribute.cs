using System.ComponentModel.DataAnnotations;
using TimesheetManagement.DAL.Domain;

namespace TimesheetManagement.API.Models
{
    public class TimesheetValidationAttribute : ValidationAttribute
    {
        protected override ValidationResult? IsValid(object? value, ValidationContext validationContext)
        {
            var timesheet = validationContext.ObjectInstance;
            
            if (timesheet is TimesheetDto dto)
            {
                return ValidateTimesheetDto(dto);
            }
            else if (timesheet is Timesheet timesheetEntity)
            {
                return ValidateTimesheetEntity(timesheetEntity);
            }
            
            return ValidationResult.Success;
        }
        
        private ValidationResult? ValidateTimesheetDto(TimesheetDto dto)
        {
            if (dto.Category == Category.Absent)
            {
                // For Absent category, working hours should be 0
                if (dto.WorkingHours != 0)
                {
                    return new ValidationResult("Working hours should be 0 when absent");
                }
                
                // For Absent category, task is not required (will be set to "Absent")
                if (string.IsNullOrWhiteSpace(dto.Task))
                {
                    dto.Task = "Absent";
                }
            }
            else
            {
                // For Present/Leave categories, validate working hours and task
                if (dto.WorkingHours < 0 || dto.WorkingHours > 24)
                {
                    return new ValidationResult("Working hours must be between 0 and 24");
                }
                
                if (string.IsNullOrWhiteSpace(dto.Task))
                {
                    return new ValidationResult("Task is required for Present and Leave categories");
                }
            }
            
            return ValidationResult.Success;
        }
        
        private ValidationResult? ValidateTimesheetEntity(Timesheet timesheet)
        {
            if (timesheet.Category == Category.Absent)
            {
                // For Absent category, working hours should be 0
                if (timesheet.WorkingHours != 0)
                {
                    return new ValidationResult("Working hours should be 0 when absent");
                }
                
                // For Absent category, task is not required (will be set to "Absent")
                if (string.IsNullOrWhiteSpace(timesheet.Task))
                {
                    timesheet.Task = "Absent";
                }
            }
            else
            {
                // For Present/Leave categories, validate working hours and task
                if (timesheet.WorkingHours < 0 || timesheet.WorkingHours > 24)
                {
                    return new ValidationResult("Working hours must be between 0 and 24");
                }
                
                if (string.IsNullOrWhiteSpace(timesheet.Task))
                {
                    return new ValidationResult("Task is required for Present and Leave categories");
                }
            }
            
            return ValidationResult.Success;
        }
    }
} 