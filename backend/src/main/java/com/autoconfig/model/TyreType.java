package com.autoconfig.model;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;

@Entity @Table(name = "tyre_types")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class TyreType {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    private String name;
    private String size;
    private String brand;
    private String description;
    private BigDecimal price;
    private Boolean active;
}
