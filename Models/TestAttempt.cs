namespace AptitudeApp.API.Models;

public class TestAttempt
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public int TestId { get; set; }
    public DateTime StartedAt { get; set; } = DateTime.UtcNow;
    public DateTime? CompletedAt { get; set; }
    public string Status { get; set; } = "InProgress"; // InProgress, Completed, Analysed
    public string? AIReport { get; set; } // JSON from Gemini

    public User User { get; set; } = null!;
    public Test Test { get; set; } = null!;
    public List<Answer> Answers { get; set; } = new();
}