package com.example.demo.repository;

import com.example.demo.entity.Inventory;
import com.example.demo.entity.Inventory.StockStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InventoryRepository extends JpaRepository<Inventory, Long> {

    List<Inventory> findByStockStatus(StockStatus stockStatus);

    @Query("SELECT i FROM Inventory i WHERE LOWER(i.productName) LIKE LOWER(CONCAT('%', :productName, '%'))")
    List<Inventory> searchByProductName(@Param("productName") String productName);

    List<Inventory> findByWarehouseLocation(String warehouseLocation);

    List<Inventory> findBySupplierName(String supplierName);
}

