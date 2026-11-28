FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

COPY ["src/TalentTrack.API/TalentTrack.API.csproj", "src/TalentTrack.API/"]
COPY ["src/TalentTrack.Application/TalentTrack.Application.csproj", "src/TalentTrack.Application/"]
COPY ["src/TalentTrack.Domain/TalentTrack.Domain.csproj", "src/TalentTrack.Domain/"]
COPY ["src/TalentTrack.Infrastructure/TalentTrack.Infrastructure.csproj", "src/TalentTrack.Infrastructure/"]
RUN dotnet restore "src/TalentTrack.API/TalentTrack.API.csproj"

COPY . .
WORKDIR "/src/src/TalentTrack.API"
RUN dotnet publish "TalentTrack.API.csproj" -c Release -o /app/publish

FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app
COPY --from=build /app/publish .
EXPOSE 8080
ENTRYPOINT ["dotnet", "TalentTrack.API.dll"]
