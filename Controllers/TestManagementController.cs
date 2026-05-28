using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using AptitudeApp.API.Data;
using AptitudeApp.API.Models;

namespace AptitudeApp.API.Controllers;

[ApiController]
[Route("api/admin/tests")]
[Authorize(Roles = "Admin")]
public class TestManagementController : ControllerBase
{
    private readonly AppDbContext _db;
    public TestManagementController(AppDbContext db) => _db = db;

    // GET all tests with question count
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var tests = await _db.Tests
            .Select(t => new {
                t.Id,
                t.Title,
                t.Description,
                t.TimeLimitMinutes,
                t.IsActive,
                t.CreatedAt,
                QuestionCount = _db.Questions.Count(q => q.TestId == t.Id && q.IsActive),
                AttemptCount = _db.TestAttempts.Count(a => a.TestId == t.Id),
            })
            .OrderByDescending(t => t.CreatedAt)
            .ToListAsync();
        return Ok(tests);
    }

    // GET single test with all questions
    [HttpGet("{id}")]
    public async Task<IActionResult> GetOne(int id)
    {
        var test = await _db.Tests
            .Include(t => t.Questions.Where(q => q.IsActive).OrderBy(q => q.OrderIndex))
            .FirstOrDefaultAsync(t => t.Id == id);
        if (test == null) return NotFound();
        return Ok(test);
    }

    // POST create new test with questions
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateTestDto dto)
    {
        var test = new Test
        {
            Title = dto.Title,
            Description = dto.Description,
            TimeLimitMinutes = dto.TimeLimitMinutes,
            Questions = dto.Questions.Select((q, i) => new Question
            {
                QuotientType = q.QuotientType,
                QuestionText = q.QuestionText,
                OrderIndex = i + 1,
            }).ToList()
        };
        _db.Tests.Add(test);
        await _db.SaveChangesAsync();
        return Ok(test);
    }

    // PUT update test metadata
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateTestDto dto)
    {
        var test = await _db.Tests.FindAsync(id);
        if (test == null) return NotFound();
        test.Title = dto.Title; test.Description = dto.Description;
        test.TimeLimitMinutes = dto.TimeLimitMinutes; test.IsActive = dto.IsActive;
        await _db.SaveChangesAsync();
        return Ok(test);
    }

    // DELETE test (soft)
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var test = await _db.Tests.FindAsync(id);
        if (test == null) return NotFound();
        test.IsActive = false;
        await _db.SaveChangesAsync();
        return Ok(new { message = "Test deactivated." });
    }

    // POST add question to existing test
    [HttpPost("{id}/questions")]
    public async Task<IActionResult> AddQuestion(int id, [FromBody] QuestionDto dto)
    {
        var maxOrder = await _db.Questions.Where(q => q.TestId == id).MaxAsync(q => (int?)q.OrderIndex) ?? 0;
        var q2 = new Question
        {
            TestId = id,
            QuotientType = dto.QuotientType,
            QuestionText = dto.QuestionText,
            OrderIndex = maxOrder + 1
        };
        _db.Questions.Add(q2);
        await _db.SaveChangesAsync();
        return Ok(q2);
    }

    // PUT edit a question
    [HttpPut("{id}/questions/{qId}")]
    public async Task<IActionResult> EditQuestion(int id, int qId, [FromBody] QuestionDto dto)
    {
        var q = await _db.Questions.FirstOrDefaultAsync(x => x.Id == qId && x.TestId == id);
        if (q == null) return NotFound();
        q.QuotientType = dto.QuotientType; q.QuestionText = dto.QuestionText;
        await _db.SaveChangesAsync();
        return Ok(q);
    }

    // DELETE question (soft)
    [HttpDelete("{id}/questions/{qId}")]
    public async Task<IActionResult> DeleteQuestion(int id, int qId)
    {
        var q = await _db.Questions.FirstOrDefaultAsync(x => x.Id == qId && x.TestId == id);
        if (q == null) return NotFound();
        q.IsActive = false;
        await _db.SaveChangesAsync();
        return Ok(new { message = "Question removed." });
    }
}

public record CreateTestDto(string Title, string Description, int TimeLimitMinutes, List<QuestionDto> Questions);
public record UpdateTestDto(string Title, string Description, int TimeLimitMinutes, bool IsActive);
public record QuestionDto(string QuotientType, string QuestionText);