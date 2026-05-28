using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using AptitudeApp.API.Data;

namespace AptitudeApp.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class AdminController : ControllerBase
{
    private readonly AppDbContext _db;
    public AdminController(AppDbContext db) => _db = db;

    // GET /api/admin/stats
    [HttpGet("stats")]
    public async Task<IActionResult> GetStats()
    {
        var totalStudents = await _db.Users.CountAsync(u => u.Role == "Student");
        var completedTests = await _db.TestAttempts.CountAsync(a => a.Status == "Completed" || a.Status == "Analysed");
        var reportsGenerated = await _db.TestAttempts.CountAsync(a => a.Status == "Analysed");

        var scores = await _db.TestAttempts
            .Where(a => a.Status == "Analysed" && a.AIReport != null)
            .Select(a => a.AIReport!)
            .ToListAsync();

        double averageScore = 0;
        if (scores.Count > 0)
        {
            var parsed = scores.Select(r =>
            {
                try
                {
                    using var doc = System.Text.Json.JsonDocument.Parse(r);
                    if (doc.RootElement.TryGetProperty("overall_score", out var s))
                        return (double?)s.GetDouble();
                }
                catch { }
                return null;
            }).Where(s => s.HasValue).Select(s => s!.Value).ToList();

            if (parsed.Count > 0)
                averageScore = Math.Round(parsed.Average(), 1);
        }

        return Ok(new
        {
            totalStudents,
            completedTests,
            reportsGenerated,
            averageScore,
        });
    }

    // GET /api/admin/students?limit=50
    [HttpGet("students")]
    public async Task<IActionResult> GetStudents([FromQuery] int limit = 100)
    {
        var students = await _db.Users
            .Where(u => u.Role == "Student" && u.IsActive)
            .OrderByDescending(u => u.CreatedAt)
            .Take(limit)
            .Select(u => new
            {
                u.Id,
                u.FullName,
                u.Email,
                u.CreatedAt,
                Attempts = _db.TestAttempts
                    .Where(a => a.UserId == u.Id)
                    .OrderByDescending(a => a.StartedAt)
                    .Select(a => new { a.Id, a.TestId, a.Status, a.CompletedAt })
                    .ToList()
            })
            .ToListAsync();

        return Ok(students);
    }

    // GET /api/admin/reports
    [HttpGet("reports")]
    public async Task<IActionResult> GetReports()
    {
        var attempts = await _db.TestAttempts
            .Include(a => a.User)
            .Include(a => a.Test)
            .Where(a => a.Status == "Analysed")
            .OrderByDescending(a => a.CompletedAt)
            .ToListAsync();

        var result = attempts.Select(a =>
        {
            double? score = null;
            if (a.AIReport != null)
            {
                try
                {
                    using var doc = System.Text.Json.JsonDocument.Parse(a.AIReport);
                    if (doc.RootElement.TryGetProperty("overall_score", out var s))
                        score = s.GetDouble();
                }
                catch { }
            }
            return new
            {
                AttemptId = a.Id,
                StudentName = a.User.FullName,
                Email = a.User.Email,
                TestTitle = a.Test.Title,
                CompletedAt = a.CompletedAt,
                OverallScore = score,
            };
        });

        return Ok(result);
    }

    // DELETE /api/admin/students/{id}  (soft delete)
    [HttpDelete("students/{id}")]
    public async Task<IActionResult> DeactivateStudent(int id)
    {
        var user = await _db.Users.FindAsync(id);
        if (user == null || user.Role == "Admin") return NotFound();
        user.IsActive = false;
        await _db.SaveChangesAsync();
        return Ok(new { message = "Student deactivated." });
    }
}