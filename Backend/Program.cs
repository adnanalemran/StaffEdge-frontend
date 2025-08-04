  
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Scalar.AspNetCore;
using System.Text;
using TimesheetManagement.BLL.Interface;
using TimesheetManagement.BLL.Services;
using TimesheetManagement.DAL.Domain;
using TimesheetManagement.DAL.Domain.Context;
using TimesheetManagement.DAL.Interface;
using TimesheetManagement.DAL.Repositories;
using Timesheet.DTO;

namespace TimesheetManagement.API
{
    public class Program
    {
        public static void Main(string[] args)
        {
            var builder = WebApplication.CreateBuilder(args);

            // Add services to the container.
            builder.Services.AddEndpointsApiExplorer();
            builder.Services.AddControllers();
            builder.Services.AddOpenApi();

            // Configure CORS to allow all origins, headers, and methods
            builder.Services.AddCors(options =>
            {
                options.AddPolicy("AllowAll", policy =>
                {
                    policy.AllowAnyOrigin()
                          .AllowAnyHeader()
                          .AllowAnyMethod();
                });
            });

            // Add EF Core with SQL Server
            builder.Services.AddDbContext<ApplicationDBContext>(options =>
                options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

            // Register repositories
            builder.Services.AddTransient<IUserRepository, UserRepository>();
            builder.Services.AddTransient<ITimesheetRepository, TimesheetRepository>();
            builder.Services.AddTransient<IWorkingDayRepository, WorkingDayRepository>();
            builder.Services.AddTransient<IRoleManagementRepository, RoleManagementRepository>();
            builder.Services.AddTransient<TimesheetManagement.DAL.Interface.IHolidayRepository, TimesheetManagement.DAL.Repositories.HolidayRepository>();
            builder.Services.AddTransient<TimesheetManagement.DAL.Interface.ILeaveRepository, TimesheetManagement.DAL.Repositories.LeaveRepository>();
            builder.Services.AddTransient<TimesheetManagement.DAL.Interface.ILeaveApplicationRepository, TimesheetManagement.DAL.Repositories.LeaveApplicationRepository>();

            // Register services
            builder.Services.AddTransient<IUserService, UserService>();
            builder.Services.AddTransient<ITimesheetService, TimesheetService>();
            builder.Services.AddTransient<IWorkingDayService, WorkingDayService>();
            builder.Services.AddTransient<IRoleManagementService, RoleManagementService>();
            builder.Services.AddTransient<TimesheetManagement.BLL.Interface.IHolidayService, TimesheetManagement.BLL.Services.HolidayService>();
            builder.Services.AddTransient<TimesheetManagement.BLL.Interface.ILeaveService, TimesheetManagement.BLL.Services.LeaveService>();
            builder.Services.AddTransient<TimesheetManagement.BLL.Interface.ILeaveApplicationService, TimesheetManagement.BLL.Services.LeaveApplicationService>();

            // Register AutoMapper
            builder.Services.AddAutoMapper(typeof(Program));

            // Configure JWT
            var jwtSection = builder.Configuration.GetSection("JwtSettings");
            builder.Services.Configure<JwtSettings>(jwtSection);
            var jwtSettings = jwtSection.Get<JwtSettings>();

            if (jwtSettings == null)
            {
                throw new InvalidOperationException("JWT settings not found in configuration");
            }

            var key = Encoding.ASCII.GetBytes(jwtSettings.Secret);

            builder.Services.AddAuthentication(options =>
            {
                options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
                options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
            })
            .AddJwtBearer(options =>
            {
                options.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuer = true,
                    ValidateAudience = true,
                    ValidateLifetime = true,
                    ValidateIssuerSigningKey = true,
                    ValidIssuer = jwtSettings.Issuer,
                    ValidAudience = jwtSettings.Audience,
                    IssuerSigningKey = new SymmetricSecurityKey(key)
                };
            });

            var app = builder.Build();

            // Configure the HTTP request pipeline.
            if (app.Environment.IsDevelopment())
            {
                app.MapOpenApi();
                app.MapScalarApiReference();
            }

            // Only use HTTPS redirection in production to avoid CORS preflight issues
            if (!app.Environment.IsDevelopment())
            {
                app.UseHttpsRedirection();
            }

            // Enable CORS (must be before authentication)
            app.UseCors("AllowAll");

            app.UseMiddleware<GlobalExceptionMiddleware>();

            app.UseAuthentication();
            app.UseAuthorization();

            app.MapControllers();

            app.Run();
        }
    }
}
