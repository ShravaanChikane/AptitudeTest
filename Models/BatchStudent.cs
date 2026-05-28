namespace AptitudeApp.API.Models;

public class BatchStudent
{
    public int Id { get; set; }
    public int BatchId { get; set; }
    public int UserId { get; set; }
    public DateTime AddedAt { get; set; } = DateTime.UtcNow;

    public Batch Batch { get; set; } = null!;
    public User User { get; set; } = null!;
}