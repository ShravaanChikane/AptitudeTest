using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using AptitudeApp.API.Data;
using AptitudeApp.API.Models;

namespace AptitudeApp.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class TestController : ControllerBase
{
    private readonly AppDbContext _db;
    public TestController(AppDbContext db) => _db = db;

    // Get all active tests
    [HttpGet]
    public async Task<IActionResult> GetTests()
    {
        var tests = await _db.Tests.Where(t => t.IsActive)
            .Select(t => new { t.Id, t.Title, t.Description, t.TimeLimitMinutes })
            .ToListAsync();
        return Ok(tests);
    }

    // Start a test attempt (prevents double attempt)
    [HttpPost("{testId}/start")]
    public async Task<IActionResult> StartTest(int testId)
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        var existing = await _db.TestAttempts
            .FirstOrDefaultAsync(a => a.UserId == userId && a.TestId == testId);

        if (existing != null)
            return BadRequest(new { message = "You have already attempted this test.", attemptId = existing.Id });

        var test = await _db.Tests.Include(t => t.Questions)
            .FirstOrDefaultAsync(t => t.Id == testId);
        if (test == null) return NotFound();

        var attempt = new TestAttempt { UserId = userId, TestId = testId };
        _db.TestAttempts.Add(attempt);
        await _db.SaveChangesAsync();

        return Ok(new
        {
            attemptId = attempt.Id,
            questions = test.Questions.OrderBy(q => q.OrderIndex)
                .Select(q => new { q.Id, q.QuotientType, q.QuestionText, q.OrderIndex })
        });
    }

    // Submit all answers
    [HttpPost("{testId}/submit")]
    public async Task<IActionResult> SubmitTest(int testId, [FromBody] SubmitDto dto)
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var attempt = await _db.TestAttempts
            .Include(a => a.Answers)
            .FirstOrDefaultAsync(a => a.Id == dto.AttemptId && a.UserId == userId);

        if (attempt == null) return NotFound();
        if (attempt.Status != "InProgress") return BadRequest(new { message = "Test already submitted." });

        foreach (var ans in dto.Answers)
        {
            attempt.Answers.Add(new Answer
            {
                QuestionId = ans.QuestionId,
                ResponseText = ans.ResponseText
            });
        }

        attempt.Status = "Completed";
        attempt.CompletedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        return Ok(new { message = "Test submitted successfully.", attemptId = attempt.Id });
    }
    [HttpGet("my-attempts")]
    public async Task<IActionResult> MyAttempts()
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        var attempts = await _db.TestAttempts
            .Where(a => a.UserId == userId)
            .OrderByDescending(a => a.StartedAt)
            .Select(a => new
            {
                a.Id,
                a.TestId,
                a.Status,
                a.StartedAt,
                a.CompletedAt,
            })
            .ToListAsync();

        return Ok(attempts);
    }
}

public record SubmitDto(int AttemptId, List<AnswerDto> Answers);
public record AnswerDto(int QuestionId, string ResponseText);
