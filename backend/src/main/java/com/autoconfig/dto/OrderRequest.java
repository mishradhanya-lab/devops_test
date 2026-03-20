package com.autoconfig.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import java.util.List;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class OrderRequest {
    @NotBlank private String customerName;
    @Email @NotBlank private String customerEmail;
    private String customerPhone;

    @NotNull private Integer modelId;
    @NotNull private Integer colorId;
    @NotNull private Integer lightTypeId;
    @NotNull private Integer mirrorTypeId;
    @NotNull private Integer tyreTypeId;
    private List<Integer> featureIds;
    @NotNull private Integer locationId;
}
