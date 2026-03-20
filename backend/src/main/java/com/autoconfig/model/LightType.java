package com.autoconfig.model;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;

@Entity @Table(name = "light_types")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class LightType {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    private String name;
    private String description;
    private BigDecimal price;
    private Boolean active;
}
