package com.autoconfig.dto;

import lombok.*;
import java.math.BigDecimal;
import java.util.List;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class PriceQuoteResponse {
    private String modelName;
    private String modelVariant;
    private String segment;
    private String locationCity;
    private String locationState;

    private BigDecimal basePrice;
    private BigDecimal colorPrice;
    private BigDecimal lightPrice;
    private BigDecimal mirrorPrice;
    private BigDecimal tyrePrice;
    private BigDecimal featuresPrice;
    private BigDecimal optionsSubtotal;

    private BigDecimal subtotalBeforeTax;
    private BigDecimal rtoCharge;
    private BigDecimal insuranceAmount;
    private BigDecimal taxRate;
    private BigDecimal taxAmount;
    private BigDecimal totalOnRoadPrice;

    private List<FeatureItem> selectedFeatures;

    @Data @AllArgsConstructor @NoArgsConstructor
    public static class FeatureItem {
        private String name;
        private String category;
        private BigDecimal price;
    }
}
