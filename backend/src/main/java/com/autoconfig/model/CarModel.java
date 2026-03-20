package com.autoconfig.model;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity @Table(name = "car_models")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class CarModel {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    private String name;
    private String variant;
    @Enumerated(EnumType.STRING)
    private Segment segment;
    private BigDecimal basePrice;
    private String description;
    private String imageUrl;
    private Boolean active;
    private LocalDateTime createdAt;

    public enum Segment { Hatchback, Sedan, SUV, MUV, Coupe, Truck }
}
