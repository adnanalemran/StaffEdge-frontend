using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TimesheetManagement.DAL.Migrations
{
    /// <inheritdoc />
    public partial class EnhanceTimesheetModel : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "ApprovalComment",
                table: "Timesheets",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "ApprovedBy",
                table: "Timesheets",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "ApprovedDate",
                table: "Timesheets",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<TimeOnly>(
                name: "BreakEndTime",
                table: "Timesheets",
                type: "time",
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "BreakHours",
                table: "Timesheets",
                type: "decimal(18,2)",
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<TimeOnly>(
                name: "BreakStartTime",
                table: "Timesheets",
                type: "time",
                nullable: true);

            migrationBuilder.AddColumn<TimeOnly>(
                name: "CheckInTime",
                table: "Timesheets",
                type: "time",
                nullable: true);

            migrationBuilder.AddColumn<TimeOnly>(
                name: "CheckOutTime",
                table: "Timesheets",
                type: "time",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "HolidayName",
                table: "Timesheets",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "IPAddress",
                table: "Timesheets",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "IsHoliday",
                table: "Timesheets",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<bool>(
                name: "IsWeekend",
                table: "Timesheets",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<decimal>(
                name: "OvertimeHours",
                table: "Timesheets",
                type: "decimal(18,2)",
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<int>(
                name: "Status",
                table: "Timesheets",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<string>(
                name: "WorkLocation",
                table: "Timesheets",
                type: "nvarchar(max)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ApprovalComment",
                table: "Timesheets");

            migrationBuilder.DropColumn(
                name: "ApprovedBy",
                table: "Timesheets");

            migrationBuilder.DropColumn(
                name: "ApprovedDate",
                table: "Timesheets");

            migrationBuilder.DropColumn(
                name: "BreakEndTime",
                table: "Timesheets");

            migrationBuilder.DropColumn(
                name: "BreakHours",
                table: "Timesheets");

            migrationBuilder.DropColumn(
                name: "BreakStartTime",
                table: "Timesheets");

            migrationBuilder.DropColumn(
                name: "CheckInTime",
                table: "Timesheets");

            migrationBuilder.DropColumn(
                name: "CheckOutTime",
                table: "Timesheets");

            migrationBuilder.DropColumn(
                name: "HolidayName",
                table: "Timesheets");

            migrationBuilder.DropColumn(
                name: "IPAddress",
                table: "Timesheets");

            migrationBuilder.DropColumn(
                name: "IsHoliday",
                table: "Timesheets");

            migrationBuilder.DropColumn(
                name: "IsWeekend",
                table: "Timesheets");

            migrationBuilder.DropColumn(
                name: "OvertimeHours",
                table: "Timesheets");

            migrationBuilder.DropColumn(
                name: "Status",
                table: "Timesheets");

            migrationBuilder.DropColumn(
                name: "WorkLocation",
                table: "Timesheets");
        }
    }
}
