const medicineApi = "/api/medicines";

document.addEventListener("DOMContentLoaded", () => {
    loadMedicines();
    loadSales();
});

async function loadMedicines() {

    const response = await fetch(medicineApi);
    const medicines = await response.json();

    const searchText =
        document.getElementById("search")?.value?.toLowerCase() || "";

    const medicineTable =
        document.getElementById("medicineTable");

    const medicineSelect =
        document.getElementById("medicineSelect");

    medicineTable.innerHTML = "";
    medicineSelect.innerHTML = "";

    medicines
        .filter(m =>
            m.fullName.toLowerCase().includes(searchText))
        .forEach(medicine => {

            let row = document.createElement("tr");

            const expiryDate =
                new Date(medicine.expiryDate);

            const daysRemaining =
                (expiryDate - new Date()) /
                (1000 * 60 * 60 * 24);

            if (daysRemaining < 30) {
                row.classList.add("expiry-warning");
            }
            else if (medicine.quantity < 10) {
                row.classList.add("stock-warning");
            }

            row.innerHTML = `
                <td>${medicine.fullName}</td>
                <td>${medicine.brand}</td>
                <td>${medicine.expiryDate.split('T')[0]}</td>
                <td>${medicine.quantity}</td>
                <td>${medicine.price.toFixed(2)}</td>
            `;

            medicineTable.appendChild(row);

            medicineSelect.innerHTML += `
                <option value="${medicine.id}">
                    ${medicine.fullName}
                </option>`;
        });
}

async function addMedicine() {

    const medicine = {
        fullName: document.getElementById("name").value,
        brand: document.getElementById("brand").value,
        quantity: parseInt(document.getElementById("qty").value),
        price: parseFloat(document.getElementById("price").value),
        expiryDate: document.getElementById("expiry").value,
        notes: document.getElementById("notes").value
    };

    const response = await fetch(medicineApi, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(medicine)
    });

    if (response.ok) {
        clearMedicineForm();
        loadMedicines();
    }
}

async function sellMedicine() {

    const request = {
        medicineId:
            parseInt(
                document.getElementById("medicineSelect").value),

        quantity:
            parseInt(
                document.getElementById("sellQty").value)
    };

    const response = await fetch(
        `${medicineApi}/sell`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(request)
        });

    if (response.ok) {
        document.getElementById("sellQty").value = "";
        loadMedicines();
        loadSales();
    }
    else {
        const error = await response.text();
        alert(error);
    }
}

async function loadSales() {

    const response =
        await fetch(`${medicineApi}/sales`);

    const sales =
        await response.json();

    const salesTable =
        document.getElementById("salesTable");

    salesTable.innerHTML = "";

    sales.forEach(sale => {

        salesTable.innerHTML += `
            <tr>
                <td>${sale.medicineName}</td>
                <td>${sale.quantitySold}</td>
                <td>${sale.unitPrice.toFixed(2)}</td>
                <td>${sale.totalAmount.toFixed(2)}</td>
                <td>${new Date(sale.saleDate)
                        .toLocaleDateString()}</td>
            </tr>`;
    });
}

function clearMedicineForm() {

    document.getElementById("name").value = "";
    document.getElementById("brand").value = "";
    document.getElementById("qty").value = "";
    document.getElementById("price").value = "";
    document.getElementById("expiry").value = "";
    document.getElementById("notes").value = "";
}
