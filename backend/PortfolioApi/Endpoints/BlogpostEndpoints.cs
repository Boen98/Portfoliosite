using Microsoft.AspNetCore.Http.HttpResults;
using PortfolioApi.Dtos;
using PortfolioApi.Services;

namespace PortfolioApi.Endpoints;
public static class BlogpostEndpoints
{
    public static void MapBlogpostEndpoints(this WebApplication app)
    {
        var blogpostRoutes = app.MapGroup("/api/blogposts")
            .WithTags("Blogposts");

        // Alle blogposts ophalen.
        blogpostRoutes.MapGet("/", async (BlogpostService service) =>
        {
            var blogposts = await service.HaalAlleOpAsync();

            return TypedResults.Ok(blogposts);
        });

        blogpostRoutes.MapGet("/{id:int}",
            async Task<Results<Ok<BlogpostResponseDto>, NotFound>>
            (int id, BlogpostService service) =>
        {
            var blogpost = await service.HaalOpIdAsync(id);

            if (blogpost is not null)
            {
                return TypedResults.Ok(blogpost);
            }
            else
            {
                return TypedResults.NotFound();
            }
        });

        // Een nieuwe blogpost aanmaken.
        blogpostRoutes.MapPost("/",
            async Task<Results<Created<BlogpostResponseDto>, ValidationProblem>>
            (BlogpostCreateDto invoer, BlogpostService service) =>
        {
            var fout = ValideerBlogpost(invoer.Titel, invoer.Inhoud);
            if (fout != null)
            {
                return fout;
            }

            var blogpost = await service.MaakAanAsync(invoer);

            return TypedResults.Created(
                $"/api/blogposts/{blogpost.Id}", blogpost);
        })
            .RequireAuthorization("KanPortfolioBewerken")
            .DisableCookieRedirect();

        blogpostRoutes.MapPut("/{id:int}",
            async Task<Results<NoContent, NotFound, ValidationProblem>>
            (int id, BlogpostUpdateDto invoer, BlogpostService service) =>
        {
            var fout = ValideerBlogpost(invoer.Titel, invoer.Inhoud);
            if (fout != null)
            {
                return fout;
            }

            var bijgewerkt = await service.WerkBijAsync(id, invoer, service);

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

        blogpostRoutes.MapDelete("/{id:int}",
            async Task<Results<NoContent, NotFound>>
            (int id, BlogpostService service) =>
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

    // Hergebruik dezelfde controle bij het aanmaken en wijzigen.
    private static ValidationProblem? ValideerBlogpost(string? titel, string? inhoud)
    {
        var fouten = new Dictionary<string, string[]>();

        if (string.IsNullOrWhiteSpace(titel))
        {
            fouten["titel"] = ["Vul een titel in."];
        }

        if (string.IsNullOrWhiteSpace(inhoud))
        {
            fouten["inhoud"] = ["Vul de inhoud in."];
        }

        return fouten.Count == 0 ? null : TypedResults.ValidationProblem(fouten);
    }
}
