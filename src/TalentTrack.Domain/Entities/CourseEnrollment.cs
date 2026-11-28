using TalentTrack.Domain.Common;

namespace TalentTrack.Domain.Entities;

public class CourseEnrollment : BaseEntity
{
    public Guid CourseId { get; set; }
    public Course Course { get; set; } = null!;

    public Guid TraineeUserId { get; set; }
    public User TraineeUser { get; set; } = null!;

    public DateTime EnrolledAt { get; set; } = DateTime.UtcNow;
}
