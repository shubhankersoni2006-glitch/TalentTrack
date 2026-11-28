using TalentTrack.Domain.Common;

namespace TalentTrack.Domain.Entities;

public class Assessment : BaseEntity
{
    public string Title { get; set; } = string.Empty;

    public Guid CourseId { get; set; }
    public Course Course { get; set; } = null!;

    public ICollection<AssessmentQuestion> AssessmentQuestions { get; set; } = new List<AssessmentQuestion>();
    public ICollection<Attempt> Attempts { get; set; } = new List<Attempt>();
}
