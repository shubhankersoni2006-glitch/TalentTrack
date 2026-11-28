using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using TalentTrack.Domain.Entities;

namespace TalentTrack.Infrastructure.Configurations;

public class SkillProfileConfiguration : IEntityTypeConfiguration<SkillProfile>
{
    public void Configure(EntityTypeBuilder<SkillProfile> builder)
    {
        builder.HasOne(sp => sp.Skill)
            .WithMany(s => s.SkillProfiles)
            .HasForeignKey(sp => sp.SkillId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(sp => new { sp.TraineeUserId, sp.SkillId }).IsUnique();
    }
}