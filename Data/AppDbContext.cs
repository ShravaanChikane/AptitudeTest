using Microsoft.EntityFrameworkCore;
using AptitudeApp.API.Models;

namespace AptitudeApp.API.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<Test> Tests => Set<Test>();
    public DbSet<Question> Questions => Set<Question>();
    public DbSet<TestAttempt> TestAttempts => Set<TestAttempt>();
    public DbSet<Answer> Answers => Set<Answer>();
    public DbSet<Batch> Batches => Set<Batch>();
    public DbSet<BatchStudent> BatchStudents => Set<BatchStudent>();
    public DbSet<BatchTest> BatchTests => Set<BatchTest>();
    public DbSet<Subscription> Subscriptions => Set<Subscription>();
    public DbSet<Payment> Payments => Set<Payment>();
    public DbSet<InstituteBranding> InstituteBranding => Set<InstituteBranding>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        b.Entity<User>().HasIndex(u => u.Email).IsUnique();

        b.Entity<BatchStudent>()
            .HasIndex(bs => new { bs.BatchId, bs.UserId }).IsUnique();

        b.Entity<BatchTest>()
            .HasIndex(bt => new { bt.BatchId, bt.TestId }).IsUnique();

        b.Entity<Subscription>()
            .Property(s => s.Amount).HasColumnType("decimal(10,2)");

        b.Entity<Payment>()
            .Property(p => p.Amount).HasColumnType("decimal(10,2)");
    }
}