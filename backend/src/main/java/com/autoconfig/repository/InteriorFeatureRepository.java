package com.autoconfig.repository;
import com.autoconfig.model.InteriorFeature;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface InteriorFeatureRepository extends JpaRepository<InteriorFeature, Integer> {
    List<InteriorFeature> findByActiveTrue();
    List<InteriorFeature> findByActiveTrueOrderByCategory();
}
