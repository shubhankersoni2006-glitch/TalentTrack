using TalentTrack.Domain.Common;
using TalentTrack.Domain.Enums;

namespace TalentTrack.Domain.Entities;

public class User : BaseEntity
{
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string? ProfilePicturePath { get; set; }
    public UserRole Role { get; set; }
    public DateTime? LastLoginAt { get; set; }

    public ICollection<Course> CoursesCreated { get; set; } = new List<Course>();
    public ICollection<Attempt> Attempts { get; set; } = new List<Attempt>();
    public ICollection<SkillProfile> SkillProfiles { get; set; } = new List<SkillProfile>();
    public ICollection<CourseRating> Ratings { get; set; } = new List<CourseRating>();
    public ICollection<CourseFeedback> Feedbacks { get; set; } = new List<CourseFeedback>();
}
