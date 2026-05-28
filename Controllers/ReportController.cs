using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using AptitudeApp.API.Data;
using AptitudeApp.API.Services;

namespace AptitudeApp.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ReportController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly GeminiService _gemini;

    public ReportController(AppDbContext db, GeminiService gemini)
    {
        _db = db;
        _gemini = gemini;
    }

    // Trigger AI analysis for a completed attempt
    [HttpPost("analyse/{attemptId}")]
    public async Task<IActionResult> Analyse(int attemptId)
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var attempt = await _db.TestAttempts
            .Include(a => a.Answers).ThenInclude(a => a.Question)
            .FirstOrDefaultAsync(a => a.Id == attemptId);

        if (attempt == null) return NotFound();
        if (attempt.Status != "Completed") return BadRequest(new { message = "Test not yet completed." });

        var pairs = attempt.Answers.Select(a => new QuestionAnswerPair(
            a.Question.QuotientType,
            a.Question.QuestionText,
            a.ResponseText
        )).ToList();

        var report = await _gemini.AnalyzeAnswers(pairs);
        attempt.AIReport = report;
        attempt.Status = "Analysed";
        await _db.SaveChangesAsync();

        return Ok(new { report = System.Text.Json.JsonDocument.Parse(report) });
    }

    // Get report for a specific attempt
    [HttpGet("{attemptId}")]
    public async Task<IActionResult> GetReport(int attemptId)
    {
        var attempt = await _db.TestAttempts
            .Include(a => a.User)
            .Include(a => a.Test)
            .FirstOrDefaultAsync(a => a.Id == attemptId);

        if (attempt == null || attempt.AIReport == null) return NotFound();

        return Ok(new
        {
            student = attempt.User.FullName,
            test = attempt.Test.Title,
            completedAt = attempt.CompletedAt,
            report = System.Text.Json.JsonDocument.Parse(attempt.AIReport)
        });
    }
}