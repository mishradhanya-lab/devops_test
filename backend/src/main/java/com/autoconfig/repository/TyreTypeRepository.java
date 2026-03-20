package com.autoconfig.repository;
import com.autoconfig.model.TyreType;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface TyreTypeRepository extends JpaRepository<TyreType, Integer> {
    List<TyreType> findByActiveTrue();
}
