using MailKit.Net.Smtp;
using MimeKit;

namespace AptitudeApp.API.Services;

public class EmailService
{
    private readonly IConfiguration _config;
    public EmailService(IConfiguration config) => _config = config;

    public async Task SendAsync(string toEmail, string toName, string subject, string htmlBody)
    {
        var msg = new MimeMessage();
        msg.From.Add(new MailboxAddress(
            _config["Email:SenderName"] ?? "MindMetrics",
            _config["Email:SenderEmail"] ?? "noreply@mindmetrics.in"
        ));
        msg.To.Add(new MailboxAddress(toName, toEmail));
        msg.Subject = subject;
        msg.Body = new TextPart("html") { Text = htmlBody };

        using var client = new SmtpClient();
        await client.ConnectAsync(
            _config["Email:SmtpHost"] ?? "smtp.gmail.com",
            int.Parse(_config["Email:SmtpPort"] ?? "587"),
            MailKit.Security.SecureSocketOptions.StartTls
        );
        await client.AuthenticateAsync(
            _config["Email:Username"]!,
            _config["Email:Password"]!
        );
        await client.SendAsync(msg);
        await client.DisconnectAsync(true);
    }

    public Task SendTestInvite(string email, string name, string testName, string? deadline)
    {
        var deadlineText = deadline != null ? $"<p><strong>Deadline:</strong> {deadline}</p>" : "";
        return SendAsync(email, name, $"You have been assigned: {testName}", $@"
            <div style='font-family:sans-serif;max-width:500px;margin:0 auto'>
              <h2 style='color:#c9973a'>MindMetrics Assessment</h2>
              <p>Dear {name},</p>
              <p>You have been assigned the assessment: <strong>{testName}</strong>.</p>
              {deadlineText}
              <p>Login to <a href='http://localhost:3000/login'>MindMetrics</a> to begin.</p>
              <hr/><p style='color:#999;font-size:12px'>MindMetrics · Multi-Quotient Aptitude Platform</p>
            </div>");
    }

    public Task SendReportReady(string email, string name, string testName)
    {
        return SendAsync(email, name, "Your MindMetrics report is ready", $@"
            <div style='font-family:sans-serif;max-width:500px;margin:0 auto'>
              <h2 style='color:#c9973a'>Your Report is Ready</h2>
              <p>Dear {name},</p>
              <p>Your AI-powered assessment report for <strong>{testName}</strong> is now available.</p>
              <p><a href='http://localhost:3000/student/dashboard' style='background:#c9973a;color:#fff;padding:10px 20px;border-radius:8px;text-decoration:none'>View Report</a></p>
              <hr/><p style='color:#999;font-size:12px'>MindMetrics · Multi-Quotient Aptitude Platform</p>
            </div>");
    }
}