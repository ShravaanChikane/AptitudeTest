using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using AptitudeApp.API.Data;
using AptitudeApp.API.Models;

namespace AptitudeApp.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class SubscriptionController : ControllerBase
{
    private readonly AppDbContext _db;
    public SubscriptionController(AppDbContext db) => _db = db;

    [HttpGet("plans")]
    [AllowAnonymous]
    public IActionResult GetPlans() => Ok(new[] {
        new { Plan="Basic",      Price=2999,  MaxStudents=50,   MaxReports=50,   Features=new[]{"20 questions","AI analysis","PDF report","Email notifications"} },
        new { Plan="Pro",        Price=7999,  MaxStudents=200,  MaxReports=200,  Features=new[]{"Everything in Basic","Batch management","Leaderboard","Custom branding","Batch comparison"} },
        new { Plan="Enterprise", Price=19999, MaxStudents=1000, MaxReports=1000, Features=new[]{"Everything in Pro","Unlimited batches","Priority AI","Dedicated support","White-label reports"} },
    });

    [HttpGet("current")]
    public async Task<IActionResult> Current()
    {
        var sub = await _db.Subscriptions.OrderByDescending(s => s.StartsAt).FirstOrDefaultAsync();
        return Ok(sub);
    }

    // Create Razorpay order (stub — wire to Razorpay SDK for production)
    [HttpPost("create-order")]
    public async Task<IActionResult> CreateOrder([FromBody] CreateOrderDto dto)
    {
        var prices = new Dictionary<string, int> { { "Basic", 299900 }, { "Pro", 799900 }, { "Enterprise", 1999900 } };
        if (!prices.TryGetValue(dto.Plan, out var amountPaise))
            return BadRequest(new { message = "Invalid plan." });

        // In production: call Razorpay API to create order
        // For now return a stub order ID
        var orderId = $"order_{Guid.NewGuid():N}";
        return Ok(new
        {
            orderId,
            amount = amountPaise,
            currency = "INR",
            plan = dto.Plan,
            key = "rzp_test_XXXXXX",     // replace with your Razorpay test key
        });
    }

    // Verify payment + activate subscription
    [HttpPost("verify")]
    public async Task<IActionResult> Verify([FromBody] VerifyPaymentDto dto)
    {
        var planLimits = new Dictionary<string, (int students, int reports, int months)> {
            {"Basic", (50, 50, 1)}, {"Pro", (200, 200, 3)}, {"Enterprise", (1000, 1000, 12)}
        };

        if (!planLimits.TryGetValue(dto.Plan, out var limits))
            return BadRequest(new { message = "Invalid plan." });

        // In production: verify Razorpay signature here
        var prices = new Dictionary<string, decimal> { { "Basic", 2999 }, { "Pro", 7999 }, { "Enterprise", 19999 } };

        var sub = new Subscription
        {
            InstituteName = dto.InstituteName,
            ContactEmail = dto.ContactEmail,
            Plan = dto.Plan,
            MaxStudents = limits.students,
            MaxReports = limits.reports,
            ExpiresAt = DateTime.UtcNow.AddMonths(limits.months),
            RazorpayOrderId = dto.OrderId,
            RazorpayPaymentId = dto.PaymentId,
            IsActive = true,
        };
        _db.Subscriptions.Add(sub);

        var payment = new Payment
        {
            Subscription = sub,
            Amount = prices[dto.Plan],
            Status = "Success",
            RazorpayOrderId = dto.OrderId,
            RazorpayPaymentId = dto.PaymentId,
            RazorpaySignature = dto.Signature,
            PaidAt = DateTime.UtcNow,
        };
        _db.Payments.Add(payment);
        await _db.SaveChangesAsync();

        return Ok(new { message = "Subscription activated.", subscription = sub });
    }
}

public record CreateOrderDto(string Plan, string InstituteName, string ContactEmail);
public record VerifyPaymentDto(string Plan, string InstituteName, string ContactEmail, string OrderId, string PaymentId, string Signature);