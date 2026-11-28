using Microsoft.EntityFrameworkCore;
using TalentTrack.Domain.Entities;

namespace TalentTrack.Infrastructure.Persistence;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<User> Users => Set<User>();
    public DbSet<Course> Courses => Set<Course>();
    public DbSet<Module> Modules => Set<Module>();
    public DbSet<Skill> Skills => Set<Skill>();
    public DbSet<Question> Questions => Set<Question>();
    public DbSet<QuestionOption> QuestionOptions => Set<QuestionOption>();
    public DbSet<Assessment> Assessments => Set<Assessment>();
    public DbSet<AssessmentQuestion> AssessmentQuestions => Set<AssessmentQuestion>();
    public DbSet<Attempt> Attempts => Set<Attempt>();
    public DbSet<Answer> Answers => Set<Answer>();
    public DbSet<SkillProfile> SkillProfiles => Set<SkillProfile>();
    public DbSet<CourseRating> CourseRatings => Set<CourseRating>();
    public DbSet<CourseFeedback> CourseFeedbacks => Set<CourseFeedback>();
    public DbSet<CourseEnrollment> CourseEnrollments => Set<CourseEnrollment>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);

        modelBuilder.Entity<Skill>().HasData(
        
            new Skill { Id = Guid.Parse("11111111-1111-1111-1111-111111111111"), Name = "SQL", CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Skill { Id = Guid.Parse("22222222-2222-2222-2222-222222222222"), Name = "C#", CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Skill { Id = Guid.Parse("33333333-3333-3333-3333-333333333333"), Name = "React", CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Skill { Id = Guid.Parse("44444444-4444-4444-4444-444444444444"), Name = "Docker", CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Skill { Id = Guid.Parse("55555555-5555-5555-5555-555555555555"), Name = "Communication", CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) }
        );

         base.OnModelCreating(modelBuilder);
    }
}