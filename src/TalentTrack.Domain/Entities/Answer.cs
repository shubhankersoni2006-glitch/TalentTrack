using TalentTrack.Domain.Common;
using TalentTrack.Domain.Enums;

namespace TalentTrack.Domain.Entities;

public class Answer : BaseEntity
{
    public Guid AttemptId { get; set; }
    public Attempt Attempt { get; set; } = null!;

    public Guid QuestionId { get; set; }
    public Question Question { get; set; } = null!;

    public string TraineeResponseText { get; set; } = string.Empty;
    public bool IsCorrect { get; set; }
    public double? AIGradedScore { get; set; }
    public QuestionDifficulty DifficultyAtTimeOfAsk { get; set; }
}
