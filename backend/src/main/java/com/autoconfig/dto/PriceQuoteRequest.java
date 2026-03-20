package com.autoconfig.dto;

import lombok.*;
import java.math.BigDecimal;
import java.util.List;

// ── Price Quote Request ───────────────────────────────────
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class PriceQuoteRequest {
    private Integer modelId;
    private Integer colorId;
    private Integer lightTypeId;
    private Integer mirrorTypeId;
    private Integer tyreTypeId;
    private List<Integer> featureIds;
    private Integer locationId;
}
