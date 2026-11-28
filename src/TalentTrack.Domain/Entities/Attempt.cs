using TalentTrack.Domain.Common;

namespace TalentTrack.Domain.Entities;

public class Attempt : BaseEntity
{
    public Guid AssessmentId { get; set; }
    public Assessment Assessment { get; set; } = null!;

    public Guid TraineeUserId { get; set; }
    public User TraineeUser { get; set; } = null!;

    public DateTime StartedAt { get; set; } = DateTime.UtcNow;
    public DateTime? CompletedAt { get; set; }
    public double Score { get; set; }

    public ICollection<Answer> Answers { get; set; } = new List<Answer>();
}
