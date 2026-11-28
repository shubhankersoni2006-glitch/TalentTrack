using TalentTrack.Domain.Common;

namespace TalentTrack.Domain.Entities;

public class Course : BaseEntity
{
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;

    public Guid CreatedByUserId { get; set; }
    public User CreatedByUser { get; set; } = null!;

    public ICollection<Module> Modules { get; set; } = new List<Module>();
    public ICollection<Assessment> Assessments { get; set; } = new List<Assessment>();
    public ICollection<CourseRating> Ratings { get; set; } = new List<CourseRating>();
    public ICollection<CourseFeedback> Feedbacks { get; set; } = new List<CourseFeedback>();
}
