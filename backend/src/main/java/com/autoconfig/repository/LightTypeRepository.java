package com.autoconfig.repository;
import com.autoconfig.model.LightType;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface LightTypeRepository extends JpaRepository<LightType, Integer> {
    List<LightType> findByActiveTrue();
}
