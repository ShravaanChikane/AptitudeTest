using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using AptitudeApp.API.Data;
using AptitudeApp.API.Models;

namespace AptitudeApp.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class BatchController : ControllerBase
{
    private readonly AppDbContext _db;
    public BatchController(AppDbContext db) => _db = db;

    // GET all batches
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var batches = await _db.Batches
            .Where(b => b.IsActive)
            .Select(b => new {
                b.Id,
                b.Name,
                b.Department,
                b.Year,
                b.Description,
                b.CreatedAt,
                StudentCount = _db.BatchStudents.Count(bs => bs.BatchId == b.Id),
                TestCount = _db.BatchTests.Count(bt => bt.BatchId == b.Id && bt.IsActive),
            })
            .OrderByDescending(b => b.CreatedAt)
            .ToListAsync();
        return Ok(batches);
    }

    // GET single batch with students + tests
    [HttpGet("{id}")]
    public async Task<IActionResult> GetOne(int id)
    {
        var batch = await _db.Batches
            .Include(b => b.BatchStudents).ThenInclude(bs => bs.User)
            .Include(b => b.BatchTests).ThenInclude(bt => bt.Test)
            .FirstOrDefaultAsync(b => b.Id == id);
        if (batch == null) return NotFound();

        return Ok(new
        {
            batch.Id,
            batch.Name,
            batch.Department,
            batch.Year,
            batch.Description,
            Students = batch.BatchStudents.Select(bs => new {
                bs.User.Id,
                bs.User.FullName,
                bs.User.Email,
                bs.AddedAt
            }),
            Tests = batch.BatchTests.Where(bt => bt.IsActive).Select(bt => new {
                bt.Test.Id,
                bt.Test.Title,
                bt.Deadline,
                bt.AssignedAt
            }),
        });
    }

    // POST create batch
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] BatchDto dto)
    {
        var batch = new Batch
        {
            Name = dto.Name,
            Department = dto.Department,
            Year = dto.Year,
            Description = dto.Description
        };
        _db.Batches.Add(batch);
        await _db.SaveChangesAsync();
        return Ok(batch);
    }

    // PUT update batch
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] BatchDto dto)
    {
        var batch = await _db.Batches.FindAsync(id);
        if (batch == null) return NotFound();
        batch.Name = dto.Name; batch.Department = dto.Department;
        batch.Year = dto.Year; batch.Description = dto.Description;
        await _db.SaveChangesAsync();
        return Ok(batch);
    }

    // DELETE (soft delete)
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var batch = await _db.Batches.FindAsync(id);
        if (batch == null) return NotFound();
        batch.IsActive = false;
        await _db.SaveChangesAsync();
        return Ok(new { message = "Batch deleted." });
    }

    // POST add student to batch
    [HttpPost("{id}/students")]
    public async Task<IActionResult> AddStudent(int id, [FromBody] AddStudentDto dto)
    {
        var exists = await _db.BatchStudents.AnyAsync(bs => bs.BatchId == id && bs.UserId == dto.UserId);
        if (exists) return BadRequest(new { message = "Student already in batch." });

        _db.BatchStudents.Add(new BatchStudent { BatchId = id, UserId = dto.UserId });
        await _db.SaveChangesAsync();
        return Ok(new { message = "Student added." });
    }

    // DELETE remove student from batch
    [HttpDelete("{id}/students/{userId}")]
    public async Task<IActionResult> RemoveStudent(int id, int userId)
    {
        var bs = await _db.BatchStudents.FirstOrDefaultAsync(x => x.BatchId == id && x.UserId == userId);
        if (bs == null) return NotFound();
        _db.BatchStudents.Remove(bs);
        await _db.SaveChangesAsync();
        return Ok(new { message = "Student removed." });
    }

    // POST assign test to batch with deadline
    [HttpPost("{id}/tests")]
    public async Task<IActionResult> AssignTest(int id, [FromBody] AssignTestDto dto)
    {
        var exists = await _db.BatchTests.AnyAsync(bt => bt.BatchId == id && bt.TestId == dto.TestId);
        if (exists) return BadRequest(new { message = "Test already assigned to this batch." });

        _db.BatchTests.Add(new BatchTest
        {
            BatchId = id,
            TestId = dto.TestId,
            Deadline = dto.Deadline
        });
        await _db.SaveChangesAsync();
        return Ok(new { message = "Test assigned." });
    }

    // GET leaderboard for a batch
    [HttpGet("{id}/leaderboard")]
    public async Task<IActionResult> Leaderboard(int id)
    {
        var studentIds = await _db.BatchStudents
            .Where(bs => bs.BatchId == id)
            .Select(bs => bs.UserId)
            .ToListAsync();

        var attempts = await _db.TestAttempts
            .Include(a => a.User)
            .Where(a => studentIds.Contains(a.UserId) && a.Status == "Analysed" && a.AIReport != null)
            .ToListAsync();

        var leaderboard = attempts.Select(a => {
            double score = 0;
            try
            {
                using var doc = System.Text.Json.JsonDocument.Parse(a.AIReport!);
                if (doc.RootElement.TryGetProperty("overall_score", out var s))
                    score = s.GetDouble();
            }
            catch { }
            return new { a.User.FullName, a.User.Email, Score = score, a.CompletedAt, AttemptId = a.Id };
        })
        .OrderByDescending(x => x.Score)
        .Select((x, i) => new { Rank = i + 1, x.FullName, x.Email, x.Score, x.CompletedAt, x.AttemptId })
        .ToList();

        return Ok(leaderboard);
    }

    // GET batch comparison (avg scores per quotient)
    [HttpGet("{id}/comparison")]
    public async Task<IActionResult> Comparison(int id)
    {
        var studentIds = await _db.BatchStudents
            .Where(bs => bs.BatchId == id)
            .Select(bs => bs.UserId).ToListAsync();

        var reports = await _db.TestAttempts
            .Where(a => studentIds.Contains(a.UserId) && a.Status == "Analysed" && a.AIReport != null)
            .Select(a => a.AIReport!).ToListAsync();

        var quotients = new[] { "IQ", "EQ", "SQ", "AQ", "SI", "CQ", "CREQ", "PQ", "FQ", "DQ", "MQ", "LQ", "TQ" };
        var averages = new Dictionary<string, double>();

        foreach (var q in quotients)
        {
            var scores = new List<double>();
            foreach (var r in reports)
            {
                try
                {
                    using var doc = System.Text.Json.JsonDocument.Parse(r);
                    if (doc.RootElement.TryGetProperty(q, out var qEl) &&
                        qEl.TryGetProperty("score", out var sc))
                        scores.Add(sc.GetDouble());
                }
                catch { }
            }
            if (scores.Count > 0) averages[q] = Math.Round(scores.Average(), 1);
        }

        return Ok(new
        {
            BatchId = id,
            TotalStudents = studentIds.Count,
            Analysed = reports.Count,
            QuotientAverages = averages,
        });
    }
}

public record BatchDto(string Name, string Department, string Year, string? Description);
public record AddStudentDto(int UserId);
public record AssignTestDto(int TestId, DateTime? Deadline);