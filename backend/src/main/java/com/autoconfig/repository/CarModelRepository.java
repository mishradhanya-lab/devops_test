package com.autoconfig.repository;

import com.autoconfig.model.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CarModelRepository extends JpaRepository<CarModel, Integer> {
    List<CarModel> findByActiveTrue();
}
