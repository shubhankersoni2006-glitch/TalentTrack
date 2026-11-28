using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using TalentTrack.Domain.Entities;

namespace TalentTrack.Infrastructure.Configurations;

public class ModuleConfiguration : IEntityTypeConfiguration<Module>
{
    public void Configure(EntityTypeBuilder<Module> builder)
    {
        builder.Property(m => m.Title).IsRequired().HasMaxLength(200);

        builder.HasMany(m => m.Questions)
            .WithOne(q => q.Module)
            .HasForeignKey(q => q.ModuleId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}