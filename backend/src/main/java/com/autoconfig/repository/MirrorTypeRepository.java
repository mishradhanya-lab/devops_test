package com.autoconfig.repository;
import com.autoconfig.model.MirrorType;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface MirrorTypeRepository extends JpaRepository<MirrorType, Integer> {
    List<MirrorType> findByActiveTrue();
}
