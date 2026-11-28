using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using TalentTrack.Infrastructure.Persistence;

#nullable disable

namespace TalentTrack.Infrastructure.Migrations;

[DbContext(typeof(AppDbContext))]
[Migration("20260727120000_AddUserProfilePicture")]
public partial class AddUserProfilePicture : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<string>(
            name: "ProfilePicturePath",
            table: "Users",
            type: "character varying(500)",
            maxLength: 500,
            nullable: true);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(
            name: "ProfilePicturePath",
            table: "Users");
    }
}
