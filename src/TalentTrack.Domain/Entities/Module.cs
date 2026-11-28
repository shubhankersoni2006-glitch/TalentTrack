using TalentTrack.Domain.Common;

namespace TalentTrack.Domain.Entities;

public class Module : BaseEntity
{
    public string Title { get; set; } = string.Empty;
    public int Order { get; set; }

    public Guid CourseId { get; set; }
    public Course Course { get; set; } = null!;

    public ICollection<Question> Questions { get; set; } = new List<Question>();
}
