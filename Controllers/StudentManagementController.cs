using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using AptitudeApp.API.Data;
using AptitudeApp.API.Services;

namespace AptitudeApp.API.Controllers;

[ApiController]
[Route("api/admin/students")]
[Authorize(Roles = "Admin")]
public class StudentManagementController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly GeminiService _gemini;
    public StudentManagementController(AppDbContext db, GeminiService gemini)
    { _db = db; _gemini = gemini; }

    // PUT reset student password
    [HttpPut("{id}/reset-password")]
    public async Task<IActionResult> ResetPassword(int id, [FromBody] ResetPasswordDto dto)
    {
        var user = await _db.Users.FindAsync(id);
        if (user == null || user.Role == "Admin") return NotFound();
        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.NewPassword);
        await _db.SaveChangesAsync();
        return Ok(new { message = "Password reset successfully." });
    }

    // PUT block student
    [HttpPut("{id}/block")]
    public async Task<IActionResult> Block(int id)
    {
        var user = await _db.Users.FindAsync(id);
        if (user == null || user.Role == "Admin") return NotFound();
        user.IsActive = false;
        await _db.SaveChangesAsync();
        return Ok(new { message = "Student blocked." });
    }

    // PUT unblock student
    [HttpPut("{id}/unblock")]
    public async Task<IActionResult> Unblock(int id)
    {
        var user = await _db.Users.FindAsync(id);
        if (user == null) return NotFound();
        user.IsActive = true;
        await _db.SaveChangesAsync();
        return Ok(new { message = "Student unblocked." });
    }

    // POST manually trigger AI analysis for an attempt
    [HttpPost("attempts/{attemptId}/analyse")]
    public async Task<IActionResult> ManualAnalyse(int attemptId)
    {
        var attempt = await _db.TestAttempts
            .Include(a => a.Answers).ThenInclude(a => a.Question)
            .FirstOrDefaultAsync(a => a.Id == attemptId);

        if (attempt == null) return NotFound();
        if (attempt.Status == "InProgress")
            return BadRequest(new { message = "Test not yet submitted." });

        var pairs = attempt.Answers.Select(a => new QuestionAnswerPair(
            a.Question.QuotientType, a.Question.QuestionText, a.ResponseText
        )).ToList();

        var report = await _gemini.AnalyzeAnswers(pairs);
        attempt.AIReport = report;
        attempt.Status = "Analysed";
        await _db.SaveChangesAsync();
        return Ok(new { message = "Analysis complete.", report = System.Text.Json.JsonDocument.Parse(report) });
    }

    // GET view full answer transcript for an attempt
    [HttpGet("attempts/{attemptId}/transcript")]
    public async Task<IActionResult> GetTranscript(int attemptId)
    {
        var attempt = await _db.TestAttempts
            .Include(a => a.User)
            .Include(a => a.Test)
            .Include(a => a.Answers).ThenInclude(a => a.Question)
            .FirstOrDefaultAsync(a => a.Id == attemptId);

        if (attempt == null) return NotFound();

        return Ok(new
        {
            Student = attempt.User.FullName,
            Email = attempt.User.Email,
            Test = attempt.Test.Title,
            StartedAt = attempt.StartedAt,
            CompletedAt = attempt.CompletedAt,
            Status = attempt.Status,
            Answers = attempt.Answers.OrderBy(a => a.Question.OrderIndex).Select(a => new {
                Question = a.Question.QuestionText,
                Quotient = a.Question.QuotientType,
                Response = a.ResponseText,
                AnsweredAt = a.AnsweredAt,
                WordCount = a.ResponseText.Split(' ', StringSplitOptions.RemoveEmptyEntries).Length,
            })
        });
    }
}

public record ResetPasswordDto(string NewPassword);