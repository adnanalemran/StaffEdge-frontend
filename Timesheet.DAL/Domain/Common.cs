using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace TimesheetManagement.DAL.Domain
{
    public enum Role
    {
        Admin = 1,
        User = 2,
        Guest = 3
    }

    public enum Category
    {
        Absent = 1,
        Present = 2,
        Leave = 3
    }
}
