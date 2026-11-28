using TalentTrack.Application.DTOs.Modules;

namespace TalentTrack.Application.Interfaces;

public interface IModuleService
{
  Task<ModuleResponse> CreateModuleAsync(Guid courseId, CreateModuleRequest request, Guid requestingUserId);
  Task<List<ModuleResponse>> GetModulesByCourseAsync(Guid courseId);
  Task<bool> DeleteModuleAsync(Guid moduleId, Guid requestingUserId);
}

