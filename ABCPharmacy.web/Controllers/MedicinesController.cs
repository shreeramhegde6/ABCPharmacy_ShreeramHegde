
using Microsoft.AspNetCore.Mvc;
using ABCPharmacy.web.Repositories;
using ABCPharmacy.web.Models;
using ABCPharmacy.web.DTOS;


[ApiController]
[Route("api/[controller]")]
public class MedicinesController : ControllerBase
{
    private readonly MedicineRepository _repo;

    public MedicinesController(MedicineRepository repo)
    {
        _repo = repo;
    }

    [HttpGet]
    public async Task<IActionResult> Get() => Ok(await _repo.GetAllAsync());

    [HttpGet("sales")]
    public async Task<IActionResult> Sales() => Ok(await _repo.GetSalesAsync());

    [HttpPost]
    public async Task<IActionResult> Add(Medicine medicine)
    {
        await _repo.AddMedicineAsync(medicine);
        return Ok();
    }

    [HttpPost("sell")]
    public async Task<IActionResult> Sell(SellMedicineRequest request)
    {
        await _repo.SellMedicineAsync(request.MedicineId, request.Quantity);
        return Ok();
    }
}
