namespace TalentTrack.Application.DTOs.Attempts;

public class SubmitAnswerRequest
{
    public Guid AttemptId { get; set; }
    public Guid QuestionId { get; set; }
    public string TraineeResponseText { get; set; } = string.Empty;
    public Guid? SelectedOptionId { get; set; } // for MultipleChoice questions
}