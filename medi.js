document.addEventListener("DOMContentLoaded", function() {
    const medicineSelect = document.getElementById("medicine");
    const quantityInput = document.getElementById("quantity");
    const priceInput = document.getElementById("price");

    function updatePrice() {
        const selectedMedicine = medicineSelect.options[medicineSelect.selectedIndex];
        const price = selectedMedicine.getAttribute("data-price");
        const quantity = quantityInput.value;
        if (price) {
            priceInput.value = `₹${price * quantity}`;
        } else {
            priceInput.value = "";
        }
    }

    medicineSelect.addEventListener("change", updatePrice);
    quantityInput.addEventListener("input", updatePrice);
});