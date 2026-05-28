using AptitudeApp.API.Models;

namespace AptitudeApp.API.Data;

public static class DbSeeder
{
    public static void Seed(AppDbContext db)
    {
        // Seed Admin
        if (!db.Users.Any(u => u.Role == "Admin"))
        {
            db.Users.Add(new User
            {
                FullName = "Admin",
                Email = "admin@aptitude.com",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123"),
                Role = "Admin"
            });
            db.SaveChanges();
        }

        // Seed Phase 1 Test
        if (!db.Tests.Any())
        {
            var test = new Test
            {
                Title = "Phase 1 — Multi-Quotient Assessment",
                Description = "Comprehensive aptitude assessment covering IQ, EQ, AQ, and 10 other quotients.",
                TimeLimitMinutes = 60,
                Questions = new List<Question>
                {
                    new() { QuotientType="IQ", OrderIndex=1, QuestionText="A train travels 60 km in 45 minutes. What is its speed in km/h, and how did you arrive at the answer?" },
                    new() { QuotientType="IQ", OrderIndex=2, QuestionText="If APPLE = 50, MANGO = 52, what does GRAPE equal? Explain your logic." },
                    new() { QuotientType="EQ", OrderIndex=3, QuestionText="Your close friend gets promoted over you, and you feel it was unfair. How do you respond — internally and outwardly?" },
                    new() { QuotientType="EQ", OrderIndex=4, QuestionText="You notice a colleague is visibly upset but hasn't said anything. What do you do?" },
                    new() { QuotientType="SQ", OrderIndex=5, QuestionText="You join a new team where everyone already knows each other and seems to ignore you. Describe exactly what you would do." },
                    new() { QuotientType="SQ", OrderIndex=6, QuestionText="Describe how you typically handle disagreements in a group setting. Give a real or hypothetical example." },
                    new() { QuotientType="AQ", OrderIndex=7, QuestionText="You fail an important exam despite studying hard. Walk through your mindset and actions in the next 24 hours." },
                    new() { QuotientType="AQ", OrderIndex=8, QuestionText="A project you worked on for 3 months gets cancelled. What is your reaction and what do you do next?" },
                    new() { QuotientType="SI", OrderIndex=9, QuestionText="What gives your life meaning beyond career and money? How does that reflect in your daily decisions?" },
                    new() { QuotientType="CQ", OrderIndex=10, QuestionText="You are working with teammates from 3 different countries. One colleague's communication style conflicts with yours. How do you handle it?" },
                    new() { QuotientType="CREQ", OrderIndex=11, QuestionText="You have ₹500, 2 hours, and a whiteboard. Describe a business idea you would pitch and why." },
                    new() { QuotientType="PQ", OrderIndex=12, QuestionText="How do you manage your physical health during periods of intense academic or work pressure? Be specific." },
                    new() { QuotientType="FQ", OrderIndex=13, QuestionText="You receive ₹10,000 unexpectedly. Describe exactly how you would allocate and use it." },
                    new() { QuotientType="DQ", OrderIndex=14, QuestionText="You need to learn a completely new software tool by tomorrow morning. Describe your learning approach step by step." },
                    new() { QuotientType="DQ", OrderIndex=15, QuestionText="How are you currently using AI tools in your daily life or work? Give a specific example." },
                    new() { QuotientType="MQ", OrderIndex=16, QuestionText="You discover a colleague is quietly sharing sensitive company information with outsiders. What do you do?" },
                    new() { QuotientType="LQ", OrderIndex=17, QuestionText="Your team is visibly demotivated two days before a major deadline. You are the lead. What steps do you take?" },
                    new() { QuotientType="LQ", OrderIndex=18, QuestionText="Describe a time — real or hypothetical — when you influenced a group without having any formal authority." },
                    new() { QuotientType="TQ", OrderIndex=19, QuestionText="Someone important doubts your abilities from the start. How do you build trust with them over time?" },
                    new() { QuotientType="MQ", OrderIndex=20, QuestionText="You could gain a significant advantage by bending a rule slightly, and no one would ever find out. What do you do and why?" },
                }
            };
            db.Tests.Add(test);
            db.SaveChanges();
        }
    }
}