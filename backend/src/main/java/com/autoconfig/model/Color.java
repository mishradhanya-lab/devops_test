package com.autoconfig.model;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;

@Entity @Table(name = "colors")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Color {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    private String name;
    private String hexCode;
    @Enumerated(EnumType.STRING)
    private Finish finish;
    private BigDecimal price;
    private Boolean active;

    public enum Finish { Solid, Metallic, Pearl, Matte }
}
