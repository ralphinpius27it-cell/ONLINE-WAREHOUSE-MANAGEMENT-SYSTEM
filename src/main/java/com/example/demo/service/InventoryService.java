package com.example.demo.service;

import com.example.demo.entity.Inventory;
import com.example.demo.entity.Inventory.StockStatus;
import com.example.demo.repository.InventoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class InventoryService {

    @Autowired
    private InventoryRepository inventoryRepository;

    public Inventory createInventory(Inventory inventory) {
        inventory.setCreatedDate(LocalDateTime.now());
        inventory.setLastUpdatedDate(LocalDateTime.now());
        inventory.calculateStockStatus();
        return inventoryRepository.save(inventory);
    }

    @Transactional(readOnly = true)
    public List<Inventory> getAllInventory() {
        return inventoryRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Optional<Inventory> getInventoryById(Long id) {
        return inventoryRepository.findById(id);
    }

    public Inventory updateInventory(Long id, Inventory updatedInventory) {
        Optional<Inventory> existingInventory = inventoryRepository.findById(id);
        
        if (existingInventory.isPresent()) {
            Inventory inventory = existingInventory.get();
            inventory.setProductName(updatedInventory.getProductName());
            inventory.setWarehouseLocation(updatedInventory.getWarehouseLocation());
            inventory.setQuantity(updatedInventory.getQuantity());
            inventory.setSupplierName(updatedInventory.getSupplierName());
            inventory.setLastUpdatedDate(LocalDateTime.now());
            inventory.calculateStockStatus();
            return inventoryRepository.save(inventory);
        } else {
            throw new RuntimeException("Inventory not found with id: " + id);
        }
    }

    public void deleteInventory(Long id) {
        if (inventoryRepository.existsById(id)) {
            inventoryRepository.deleteById(id);
        } else {
            throw new RuntimeException("Inventory not found with id: " + id);
        }
    }

    @Transactional(readOnly = true)
    public List<Inventory> searchByProductName(String productName) {
        return inventoryRepository.searchByProductName(productName);
    }

    @Transactional(readOnly = true)
    public List<Inventory> filterByStockStatus(StockStatus stockStatus) {
        return inventoryRepository.findByStockStatus(stockStatus);
    }

    @Transactional(readOnly = true)
    public long getInventoryCount() {
        return inventoryRepository.count();
    }
}

