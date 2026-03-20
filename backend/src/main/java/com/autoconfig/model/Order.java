package com.autoconfig.model;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Entity @Table(name = "orders")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Order {
    @Id
    private String id;

    private String customerName;
    private String customerEmail;
    private String customerPhone;

    @ManyToOne @JoinColumn(name = "model_id")     private CarModel model;
    @ManyToOne @JoinColumn(name = "color_id")     private Color color;
    @ManyToOne @JoinColumn(name = "light_type_id") private LightType lightType;
    @ManyToOne @JoinColumn(name = "mirror_type_id") private MirrorType mirrorType;
    @ManyToOne @JoinColumn(name = "tyre_type_id") private TyreType tyreType;
    @ManyToOne @JoinColumn(name = "location_id")  private Location location;

    @ManyToMany
    @JoinTable(name = "order_features",
        joinColumns = @JoinColumn(name = "order_id"),
        inverseJoinColumns = @JoinColumn(name = "feature_id"))
    private List<InteriorFeature> features;

    private BigDecimal basePrice;
    private BigDecimal optionsPrice;
    private BigDecimal rtoCharge;
    private BigDecimal insuranceAmount;
    private BigDecimal taxAmount;
    private BigDecimal totalPrice;

    @Enumerated(EnumType.STRING)
    private Status status;
    private LocalDateTime createdAt;

    public enum Status { draft, submitted, confirmed, cancelled }
}
