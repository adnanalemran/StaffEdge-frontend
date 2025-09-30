using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace TimesheetManagement.DAL.Domain
{
    public enum Category
    {
        Absent = 1,
        Present = 2,
        Leave = 3,
        Sick = 4,
        Vacation = 5,
        Training = 6,
        Meeting = 7,
        Remote = 8
    }

    public enum TimesheetStatus
    {
        Draft = 1,
        Submitted = 2,
        Approved = 3,
        Rejected = 4,
        Revised = 5
    }

    public enum WorkLocation
    {
        Office = 1,
        Home = 2,
        Client = 3,
        Travel = 4,
        Other = 5
    }

    public enum Role
    {
        Admin = 1,
        Employee = 2,
        User = 3,
        UnAuthorized = 4
    }

    public enum EmploymentType
    {
        FullTime,
        PartTime,
        Contract,
        Intern
    }

    public enum MaritalStatus
    {
        Single,
        Married,
        Divorced,
        Widowed
    }

}
