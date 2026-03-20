package com.autoconfig.model;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;

@Entity @Table(name = "interior_features")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class InteriorFeature {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    private String name;
    @Enumerated(EnumType.STRING)
    private Category category;
    private String description;
    private BigDecimal price;
    private Boolean active;

    public enum Category { Comfort, Safety, Infotainment, Convenience, Luxury }
}
