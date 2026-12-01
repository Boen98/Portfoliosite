Portfolio van Boen

## Technieken

- .NET 10 en ASP.NET Core Minimal API
- ASP.NET Core Identity met cookie-authenticatie
- Entity Framework Core
- SQL Server LocalDB
- Swagger UI via Swashbuckle.AspNetCore

## Codestructuur

De backend staat in `backend/PortfolioApi`.

- `Program.cs`: configuratie, dependency injection en registratie van endpoints.
- `Endpoints`: aparte routegroepen voor projecten en blogposts; verwerkt requests en bepaalt HTTP-responses.
- `Services`: voert de gegevensbewerkingen uit en zet gegevens om tussen DTO's en entiteiten.
- `Dtos`: invoer voor POST en PUT en uitvoer voor GET en POST.
- `Entities`: de modellen Project en Blogpost.
- `Data`: PortfolioDbContext voor de datatoegang via EF Core.
- `Migrations`: wijzigingen van de databasestructuur.

De endpoints ontvangen en retourneren DTO's. De DbContext en services worden via dependency injection aangeboden.

## Benodigdheden

- Windows met SQL Server Express LocalDB, instantie `MSSQLLocalDB`.
- .NET 10 SDK.
- dotnet-ef. Als deze tool nog niet is geïnstalleerd:

```powershell
dotnet tool install --global dotnet-ef --version 10.0.13
```

## Database configureren

De verbinding staat onder `ConnectionStrings` in `backend/PortfolioApi/appsettings.Development.json`:

```json
"ConnectionStrings": {
  "PortfolioDatabase": "Server=(localdb)\\MSSQLLocalDB;Database=BoenPortfolioDb;Trusted_Connection=True;TrustServerCertificate=True;"
}
```

Dit onderdeel staat binnen het bestaande JSON-hoofdobject. De database heet `BoenPortfolioDb`.

Het onderstaande migratiecommando maakt de database en tabellen aan en past ook de Identity-migratie `AddIdentity` toe.

## Backend starten

Voer deze commando's uit vanuit de hoofdmap van de repository:

```powershell
cd backend/PortfolioApi
dotnet restore
dotnet ef database update -- --environment Development
dotnet run
```

Open daarna [Swagger UI](http://localhost:5168/swagger). Als de terminal een andere poort toont, gebruik dan die poort. Swagger is beschikbaar in de Development-omgeving.

## Endpoints

Voor zowel `/api/projects` als `/api/blogposts` zijn er vijf endpoints:

- GET op het basisadres: alle items ophalen.
- GET met `/{id}`: één item ophalen.
- POST op het basisadres: een item aanmaken.
- PUT met `/{id}`: een item wijzigen.
- DELETE met `/{id}`: een item verwijderen.

Test de endpoints via **Try it out** en **Execute** in Swagger. GET retourneert 200, POST retourneert 201 en een geslaagde PUT of DELETE retourneert 204. Een geldig maar niet-bestaand Id geeft bij GET op Id, PUT en DELETE een 404.

GET is openbaar. POST, PUT en DELETE vereisen de rol `Editor` of `Admin`. Zonder login geeft een schrijfverzoek `401`. Een ingelogde `Gast` krijgt `403`.

De gegevens worden opgeslagen in SQL Server en blijven na het stoppen en opnieuw starten van de API bestaan.

## Lokale testaccounts en rollen

1. Registreer via `POST /api/auth/register` drie lokale testaccounts. Elk nieuw account krijgt de rol `Gast`.
2. Vul in een lokale kopie van [testrollen.sql](Script/testrollen.sql) de e-mailadressen van twee testaccounts in hoofdletters in bij `EDITOR` en `ADMIN`. Voer het script uit op `BoenPortfolioDb`. Het derde account behoudt alleen de rol `Gast`.
3. Meld je na een rolwijziging opnieuw aan via `POST /api/auth/login` om een cookie met de bijgewerkte rollen te krijgen.

## Tests uitvoeren

Voer deze commando's uit vanuit de hoofdmap van de repository. De tests gebruiken de aparte LocalDB-database `BoenPortfolioDb_Test`.

```powershell
$env:PORTFOLIO_TEST_CONNECTION = 'Server=(localdb)\MSSQLLocalDB;Database=BoenPortfolioDb_Test;Trusted_Connection=True;TrustServerCertificate=True;'
dotnet ef database update --project backend/PortfolioApi/PortfolioApi.csproj --connection $env:PORTFOLIO_TEST_CONNECTION -- --environment Development
dotnet test Portfoliosite.slnx
```

## Brightspace-pdf

- Voeg de route- en testmatrix toe met per route de toegang, verwachte HTTP-status en bijbehorende test.
- Voeg Swagger-screenshots toe van een openbare GET, registratie, login, `401`, `403` en geslaagde schrijfacties als `Editor` en `Admin`. Laat zowel projecten als blogposts zien.
- Voeg de uitvoer van `dotnet test` toe en verwijs naar het [xUnit-testproject](../PortfolioApi.Tests).

Houd wachtwoorden, sleutels en cookiewaarden buiten de repository en screenshots.
