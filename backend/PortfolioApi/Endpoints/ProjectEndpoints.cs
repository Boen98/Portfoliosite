using Microsoft.AspNetCore.Http.HttpResults;
using PortfolioApi.Dtos;
using PortfolioApi.Services;

namespace PortfolioApi.Endpoints;

public static class ProjectEndpoints
{
    public static void MapProjectEndpoints(this WebApplication app)
    {
        var projectRoutes = app.MapGroup("/api/projects")
            .WithTags("Projecten");

        // Alle projecten ophalen.
        projectRoutes.MapGet("/", async (ProjectService service) =>
        {
            var projecten = await service.HaalAlleOpAsync();

            return TypedResults.Ok(projecten);
        });

        // Eén project ophalen op basis van het id.
        projectRoutes.MapGet("/{id:int}",
            async Task<Results<Ok<ProjectResponseDto>, NotFound>>
            (int id, ProjectService service) =>
        {
            var project = await service.HaalOpIdAsync(id);

            if (project is not null)
            {
                return TypedResults.Ok(project);
            }
            else
            {
                return TypedResults.NotFound();
            }
        });

        // Een nieuw project aanmaken.
        projectRoutes.MapPost("/",
            async Task<Results<Created<ProjectResponseDto>, ValidationProblem>>
            (ProjectCreateDto invoer, ProjectService service) =>
        {
            var fout = ValideerProject(invoer.Titel, invoer.Beschrijving);
            if (fout != null)
            {
                return fout;
            }

            var project = await service.MaakAanAsync(invoer);

            return TypedResults.Created(
                $"/api/projects/{project.Id}", project);
        })
.RequireAuthorization("KanPortfolioBewerken")
.DisableCookieRedirect();

        // Een bestaand project wijzigen.
        projectRoutes.MapPut("/{id:int}",
            async Task<Results<NoContent, NotFound, ValidationProblem>>
            (int id, ProjectUpdateDto invoer, ProjectService service) =>
        {
            var fout = ValideerProject(invoer.Titel, invoer.Beschrijving);
            if (fout != null)
            {
                return fout;
            }

            var bijgewerkt = await service.WerkBijAsync(id, invoer);

            if (bijgewerkt)
            {
                return TypedResults.NoContent();
            }
            else
            {
                return TypedResults.NotFound();
            }
        })
.RequireAuthorization("KanPortfolioBewerken")
.DisableCookieRedirect();

        // Een bestaand project verwijderen.
        projectRoutes.MapDelete("/{id:int}",
            async Task<Results<NoContent, NotFound>>
            (int id, ProjectService service) =>
        {
            var verwijderd = await service.VerwijderAsync(id);

            if (verwijderd)
            {
                return TypedResults.NoContent();
            }
            else
            {
                return TypedResults.NotFound();
            }
       })
.RequireAuthorization("KanPortfolioBewerken")
.DisableCookieRedirect();
             
    }

    // Controleer de verplichte velden vóór het opslaan of wijzigen.
    private static ValidationProblem? ValideerProject(string? titel, string? beschrijving)
    {
        var fouten = new Dictionary<string, string[]>();

        if (string.IsNullOrWhiteSpace(titel))
        {
            fouten["titel"] = ["Vul een titel in."];
        }

        if (string.IsNullOrWhiteSpace(beschrijving))
        {
            fouten["beschrijving"] = ["Vul een beschrijving in."];
        }

        return fouten.Count == 0 ? null : TypedResults.ValidationProblem(fouten);
    }
}
