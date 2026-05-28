namespace AptitudeApp.API.Models;

public class BatchTest
{
    public int Id { get; set; }
    public int BatchId { get; set; }
    public int TestId { get; set; }
    public DateTime? Deadline { get; set; }
    public DateTime AssignedAt { get; set; } = DateTime.UtcNow;
    public bool IsActive { get; set; } = true;

    public Batch Batch { get; set; } = null!;
    public Test Test { get; set; } = null!;
}