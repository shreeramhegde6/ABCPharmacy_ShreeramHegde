using System.Text.Json;
using ABCPharmacy.web.Models;
namespace ABCPharmacy.web.Repositories;


public class MedicineRepository
{
    private readonly string _medicineFile;
    private readonly string _salesFile;

    public MedicineRepository(IWebHostEnvironment env)
    {
        _medicineFile = Path.Combine(env.ContentRootPath,"Data","medicines.json");
        _salesFile = Path.Combine(env.ContentRootPath,"Data","sales.json");
    }

    public async Task<List<Medicine>> GetAllAsync()
    {
        if (!File.Exists(_medicineFile)) return new();
        var json = await File.ReadAllTextAsync(_medicineFile);
        return JsonSerializer.Deserialize<List<Medicine>>(json) ?? new();
    }

    public async Task<List<SaleRecord>> GetSalesAsync()
    {
        if (!File.Exists(_salesFile)) return new();
        var json = await File.ReadAllTextAsync(_salesFile);
        return JsonSerializer.Deserialize<List<SaleRecord>>(json) ?? new();
    }

    public async Task AddMedicineAsync(Medicine medicine)
    {
        var list = await GetAllAsync();
        medicine.Id = list.Count == 0 ? 1 : list.Max(x=>x.Id)+1;
        list.Add(medicine);
        await File.WriteAllTextAsync(_medicineFile, JsonSerializer.Serialize(list,new JsonSerializerOptions{WriteIndented=true}));
    }

    public async Task SellMedicineAsync(int medicineId,int qty)
    {
        var medicines = await GetAllAsync();
        var med = medicines.First(x=>x.Id==medicineId);

        if(med.Quantity < qty)
            throw new Exception("Insufficient stock");

        med.Quantity -= qty;

        await File.WriteAllTextAsync(_medicineFile, JsonSerializer.Serialize(medicines,new JsonSerializerOptions{WriteIndented=true}));

        var sales = await GetSalesAsync();

        sales.Add(new SaleRecord{
            Id = sales.Count==0 ? 1 : sales.Max(x=>x.Id)+1,
            MedicineId = med.Id,
            MedicineName = med.FullName,
            QuantitySold = qty,
            UnitPrice = med.Price,
            TotalAmount = med.Price * qty,
            SaleDate = DateTime.Now
        });

        await File.WriteAllTextAsync(_salesFile, JsonSerializer.Serialize(sales,new JsonSerializerOptions{WriteIndented=true}));
    }
}
