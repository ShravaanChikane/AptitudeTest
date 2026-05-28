namespace AptitudeApp.API.Models;

public class Batch
{
    public int Id { get; set; }
    public string Name { get; set; } = "";           // e.g. "MBA 2025 Batch A"
    public string Department { get; set; } = "";      // e.g. "Management"
    public string Year { get; set; } = "";            // e.g. "2025"
    public string? Description { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public bool IsActive { get; set; } = true;

    public List<BatchStudent> BatchStudents { get; set; } = new();
    public List<BatchTest> BatchTests { get; set; } = new();
}