namespace AptitudeApp.API.Models;

public class Answer
{
    public int Id { get; set; }
    public int TestAttemptId { get; set; }
    public int QuestionId { get; set; }
    public string ResponseText { get; set; } = "";
    public DateTime AnsweredAt { get; set; } = DateTime.UtcNow;

    public TestAttempt TestAttempt { get; set; } = null!;
    public Question Question { get; set; } = null!;
}