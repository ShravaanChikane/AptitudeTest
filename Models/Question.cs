using static System.Net.Mime.MediaTypeNames;

namespace AptitudeApp.API.Models;

public class Question
{
    public int Id { get; set; }
    public string QuotientType { get; set; } = ""; // IQ, EQ, AQ etc.
    public string QuestionText { get; set; } = "";
    public int OrderIndex { get; set; }
    public bool IsActive { get; set; } = true;
    public int TestId { get; set; }
    public Test Test { get; set; } = null!;
}