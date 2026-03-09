const API_URL = '/api/inventory';

// State
let currentInventory = [];
let editingId = null;

// DOM Elements
const inventoryTable = document.getElementById('inventoryTable');
const inventoryTableBody = document.getElementById('inventoryTableBody');
const loadingSpinner = document.getElementById('loadingSpinner');
const emptyState = document.getElementById('emptyState');
const alertContainer = document.getElementById('alertContainer');

// Modal Elements
const inventoryModal = document.getElementById('inventoryModal');
const modalTitle = document.getElementById('modalTitle');
const inventoryForm = document.getElementById('inventoryForm');
const closeModalBtn = document.getElementById('closeModalBtn');
const cancelBtn = document.getElementById('cancelBtn');

// Form Fields
const productNameInput = document.getElementById('productName');
const warehouseLocationInput = document.getElementById('warehouseLocation');
const quantityInput = document.getElementById('quantity');
const supplierNameInput = document.getElementById('supplierName');

// Search and Filter
const searchInput = document.getElementById('searchInput');
const statusFilter = document.getElementById('statusFilter');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadInventory();
    setupEventListeners();
});

// Event Listeners
function setupEventListeners() {
    // Add button
    document.getElementById('addBtn').addEventListener('click', openAddModal);
    
    // Search and Filter
    searchInput.addEventListener('input', debounce(handleSearch, 300));
    statusFilter.addEventListener('change', handleFilter);
    
    // Modal
    closeModalBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);
    inventoryModal.addEventListener('click', (e) => {
        if (e.target === inventoryModal) closeModal();
    });
    
    // Form Submit
    inventoryForm.addEventListener('submit', handleFormSubmit);
}

// Load Inventory
async function loadInventory() {
    showLoading();
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('Failed to fetch inventory');
        currentInventory = await response.json();
        renderInventory(currentInventory);
    } catch (error) {
        showAlert('Error loading inventory: ' + error.message, 'danger');
    } finally {
        hideLoading();
    }
}

// Render Inventory Table
function renderInventory(inventory) {
    if (!inventory || inventory.length === 0) {
        inventoryTableBody.innerHTML = '';
        emptyState.style.display = 'block';
        inventoryTable.style.display = 'none';
        return;
    }
    
    emptyState.style.display = 'none';
    inventoryTable.style.display = 'table';
    
    inventoryTableBody.innerHTML = inventory.map(item => `
        <tr class="${item.stockStatus === 'LOW_STOCK' ? 'low-stock-row' : ''}" data-id="${item.inventoryId}">
            <td>${item.inventoryId}</td>
            <td>${escapeHtml(item.productName)}</td>
            <td>${escapeHtml(item.warehouseLocation)}</td>
            <td>${item.quantity}</td>
            <td>${escapeHtml(item.supplierName || '-')}</td>
            <td>${formatDate(item.createdDate)}</td>
            <td>${formatDate(item.lastUpdatedDate)}</td>
            <td><span class="stock-badge ${getStockStatusClass(item.stockStatus)}">${formatStockStatus(item.stockStatus)}</span></td>
            <td class="action-buttons">
                <button class="btn btn-warning" onclick="editInventory(${item.inventoryId})">Edit</button>
                <button class="btn btn-danger" onclick="deleteInventory(${item.inventoryId})">Delete</button>
            </td>
        </tr>
    `).join('');
}

// Open Add Modal
function openAddModal() {
    editingId = null;
    modalTitle.textContent = 'Add New Inventory';
    inventoryForm.reset();
    clearValidationErrors();
    inventoryModal.classList.add('show');
}

// Open Edit Modal
async function editInventory(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);
        if (!response.ok) throw new Error('Failed to fetch inventory item');
        
        const item = await response.json();
        editingId = id;
        modalTitle.textContent = 'Edit Inventory';
        
        productNameInput.value = item.productName;
        warehouseLocationInput.value = item.warehouseLocation;
        quantityInput.value = item.quantity;
        supplierNameInput.value = item.supplierName || '';
        
        clearValidationErrors();
        inventoryModal.classList.add('show');
    } catch (error) {
        showAlert('Error loading inventory item: ' + error.message, 'danger');
    }
}

// Close Modal
function closeModal() {
    inventoryModal.classList.remove('show');
    editingId = null;
    inventoryForm.reset();
}

// Handle Form Submit
async function handleFormSubmit(e) {
    e.preventDefault();
    
    // Validate
    if (!validateForm()) return;
    
    const inventoryData = {
        productName: productNameInput.value.trim(),
        warehouseLocation: warehouseLocationInput.value.trim(),
        quantity: parseInt(quantityInput.value),
        supplierName: supplierNameInput.value.trim()
    };
    
    try {
        let response;
        if (editingId) {
            response = await fetch(`${API_URL}/${editingId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(inventoryData)
            });
        } else {
            response = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(inventoryData)
            });
        }
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Failed to save inventory');
        }
        
        closeModal();
        await loadInventory();
        showAlert(editingId ? 'Inventory updated successfully!' : 'Inventory added successfully!', 'success');
    } catch (error) {
        showAlert('Error saving inventory: ' + error.message, 'danger');
    }
}

// Delete Inventory
async function deleteInventory(id) {
    if (!confirm('Are you sure you want to delete this inventory item?')) return;
    
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) throw new Error('Failed to delete inventory');
        
        await loadInventory();
        showAlert('Inventory deleted successfully!', 'success');
    } catch (error) {
        showAlert('Error deleting inventory: ' + error.message, 'danger');
    }
}

// Search
async function handleSearch() {
    const searchTerm = searchInput.value.trim();
    
    if (!searchTerm) {
        await loadInventory();
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/search?productName=${encodeURIComponent(searchTerm)}`);
        if (!response.ok) throw new Error('Search failed');
        
        const results = await response.json();
        renderInventory(results);
    } catch (error) {
        showAlert('Error searching: ' + error.message, 'danger');
    }
}

// Filter
async function handleFilter() {
    const status = statusFilter.value;
    
    if (!status) {
        await loadInventory();
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/filter?status=${status}`);
        if (!response.ok) throw new Error('Filter failed');
        
        const results = await response.json();
        renderInventory(results);
    } catch (error) {
        showAlert('Error filtering: ' + error.message, 'danger');
    }
}

// Validation
function validateForm() {
    let isValid = true;
    clearValidationErrors();
    
    if (!productNameInput.value.trim()) {
        showValidationError(productNameInput, 'Product Name is required');
        isValid = false;
    }
    
    if (!warehouseLocationInput.value.trim()) {
        showValidationError(warehouseLocationInput, 'Warehouse Location is required');
        isValid = false;
    }
    
    const qty = quantityInput.value;
    if (!qty || isNaN(qty) || parseInt(qty) < 0) {
        showValidationError(quantityInput, 'Valid quantity is required');
        isValid = false;
    }
    
    return isValid;
}

function showValidationError(input, message) {
    input.classList.add('is-invalid');
    const errorDiv = document.createElement('div');
    errorDiv.className = 'invalid-feedback';
    errorDiv.textContent = message;
    input.parentNode.appendChild(errorDiv);
}

function clearValidationErrors() {
    document.querySelectorAll('.is-invalid').forEach(el => el.classList.remove('is-invalid'));
    document.querySelectorAll('.invalid-feedback').forEach(el => el.remove());
}

// Utility Functions
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatDate(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatStockStatus(status) {
    const statusMap = {
        'IN_STOCK': 'In Stock',
        'LOW_STOCK': 'Low Stock',
        'OUT_OF_STOCK': 'Out of Stock'
    };
    return statusMap[status] || status;
}

function getStockStatusClass(status) {
    const classMap = {
        'IN_STOCK': 'stock-in-stock',
        'LOW_STOCK': 'stock-low-stock',
        'OUT_OF_STOCK': 'stock-out-of-stock'
    };
    return classMap[status] || '';
}

function showLoading() {
    loadingSpinner.classList.add('show');
    emptyState.style.display = 'none';
    inventoryTable.style.display = 'none';
}

function hideLoading() {
    loadingSpinner.classList.remove('show');
}

function showAlert(message, type) {
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;
    
    alertContainer.innerHTML = '';
    alertContainer.appendChild(alert);
    
    setTimeout(() => {
        alert.remove();
    }, 5000);
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Make functions globally available
window.editInventory = editInventory;
window.deleteInventory = deleteInventory;

