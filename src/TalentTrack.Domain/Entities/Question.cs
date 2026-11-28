using TalentTrack.Domain.Common;
using TalentTrack.Domain.Enums;

namespace TalentTrack.Domain.Entities;

public class Question : BaseEntity
{
    public string Text { get; set; } = string.Empty;
    public QuestionType Type { get; set; }
    public QuestionDifficulty Difficulty { get; set; }
    public bool IsAIGenerated { get; set; }

    public Guid ModuleId { get; set; }
    public Module Module { get; set; } = null!;

    public Guid SkillId { get; set; }
    public Skill Skill { get; set; } = null!;

    public ICollection<QuestionOption> Options { get; set; } = new List<QuestionOption>();
    public ICollection<AssessmentQuestion> AssessmentQuestions { get; set; } = new List<AssessmentQuestion>();
}
