using TalentTrack.Application.DTOs.Profiles;

namespace TalentTrack.Application.Interfaces;

public interface IProfileService
{
    Task<ProfileResponse?> GetProfileAsync(Guid userId);
    Task<ProfileResponse> UploadProfilePictureAsync(
        Guid userId,
        Stream fileStream,
        string fileName,
        string contentType,
        long fileSize);
    Task RemoveProfilePictureAsync(Guid userId);
}
