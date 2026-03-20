package com.autoconfig.repository;
import com.autoconfig.model.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface OrderRepository extends JpaRepository<Order, String> {
    List<Order> findByCustomerEmailOrderByCreatedAtDesc(String email);
}
