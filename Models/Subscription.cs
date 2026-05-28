namespace AptitudeApp.API.Models;

public class Subscription : Payment
{
    public int Id { get; set; }
    public string InstituteName { get; set; } = "";
    public string ContactEmail { get; set; } = "";
    public string Plan { get; set; } = "Basic";      // Basic, Pro, Enterprise
    public int MaxStudents { get; set; } = 50;
    public int MaxReports { get; set; } = 50;
    public int UsedReports { get; set; } = 0;
    public DateTime StartsAt { get; set; } = DateTime.UtcNow;
    public DateTime ExpiresAt { get; set; } = DateTime.UtcNow.AddMonths(1);
    public bool IsActive { get; set; } = true;
    public string? RazorpayOrderId { get; set; }
    public string? RazorpayPaymentId { get; set; }

    public List<Payment> Payments { get; set; } = new();
}
