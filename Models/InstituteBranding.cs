namespace AptitudeApp.API.Models;

public class InstituteBranding
{
    public int Id { get; set; }
    public string InstituteName { get; set; } = "";
    public string? LogoBase64 { get; set; }           // stored as base64 string
    public string? PrimaryColor { get; set; } = "#c9973a";
    public string? TagLine { get; set; }
    public string? Website { get; set; }
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}