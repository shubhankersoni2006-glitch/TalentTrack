using TalentTrack.Domain.Common;

namespace TalentTrack.Domain.Entities;

public class CourseRating : BaseEntity
{
    public Guid CourseId { get; set; }
    public Course Course { get; set; } = null!;

    public Guid UserId { get; set; }
    public User User { get; set; } = null!;

    public int Rating { get; set; }
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
