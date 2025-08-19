using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Logging;
using System;
using System.Net;
using System.Text.Json;
using System.Threading.Tasks;

namespace TimesheetManagement.API
{
    public class GlobalExceptionMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly ILogger<GlobalExceptionMiddleware> _logger;

        public GlobalExceptionMiddleware(RequestDelegate next, ILogger<GlobalExceptionMiddleware> logger)
        {
            _next = next;
            _logger = logger;
        }

        public async Task InvokeAsync(HttpContext context)
        {
            try
            {
                await _next(context);
            }
            catch (Exception ex)
            {
                // Skip exception handling for OpenAPI endpoints
                if (context.Request.Path.StartsWithSegments("/openapi") || 
                    context.Request.Path.StartsWithSegments("/scalar"))
                {
                    throw; // Let the framework handle these
                }

                _logger.LogError(ex, "Unhandled exception occurred");
                
                if (!context.Response.HasStarted)
                {
                    context.Response.StatusCode = (int)HttpStatusCode.InternalServerError;
                    context.Response.ContentType = "application/json";
                    var result = JsonSerializer.Serialize(new { error = ex.Message });
                    await context.Response.WriteAsync(result);
                }
            }
        }
    }
}