package com.autoconfig.repository;
import com.autoconfig.model.Location;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface LocationRepository extends JpaRepository<Location, Integer> {
    List<Location> findByActiveTrueOrderByCity();
}
