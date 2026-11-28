using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using TalentTrack.Domain.Entities;

namespace TalentTrack.Infrastructure.Configurations;

public class UserConfiguration : IEntityTypeConfiguration<User>
{
    public void Configure(EntityTypeBuilder<User> builder)
    {
        builder.HasIndex(u => u.Email).IsUnique();

        builder.Property(u => u.FullName).IsRequired().HasMaxLength(150);
        builder.Property(u => u.Email).IsRequired().HasMaxLength(200);
        builder.Property(u => u.PasswordHash).IsRequired();
        builder.Property(u => u.ProfilePicturePath).HasMaxLength(500);

        builder.HasMany(u => u.CoursesCreated)
            .WithOne(c => c.CreatedByUser)
            .HasForeignKey(c => c.CreatedByUserId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasMany(u => u.Attempts)
            .WithOne(a => a.TraineeUser)
            .HasForeignKey(a => a.TraineeUserId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasMany(u => u.SkillProfiles)
            .WithOne(sp => sp.TraineeUser)
            .HasForeignKey(sp => sp.TraineeUserId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
