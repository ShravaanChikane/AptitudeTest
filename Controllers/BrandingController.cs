using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using AptitudeApp.API.Data;
using AptitudeApp.API.Models;

namespace AptitudeApp.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class BrandingController : ControllerBase
{
    private readonly AppDbContext _db;
    public BrandingController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<IActionResult> Get()
    {
        var b = await _db.InstituteBranding.FirstOrDefaultAsync();
        return Ok(b ?? new InstituteBranding { InstituteName = "MindMetrics" });
    }

    [HttpPut]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Update([FromBody] BrandingDto dto)
    {
        var b = await _db.InstituteBranding.FirstOrDefaultAsync();
        if (b == null)
        {
            b = new InstituteBranding();
            _db.InstituteBranding.Add(b);
        }
        b.InstituteName = dto.InstituteName;
        b.LogoBase64 = dto.LogoBase64;
        b.PrimaryColor = dto.PrimaryColor;
        b.TagLine = dto.TagLine;
        b.Website = dto.Website;
        b.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return Ok(b);
    }
}

public record BrandingDto(string InstituteName, string? LogoBase64, string? PrimaryColor, string? TagLine, string? Website);