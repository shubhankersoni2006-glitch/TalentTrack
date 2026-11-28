namespace TalentTrack.Application.DTOs.Modules;

public class CreateModuleRequest
{
    public string Title { get; set; } = string.Empty;
    public int Order { get; set; }
}