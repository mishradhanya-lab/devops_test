package com.autoconfig.service;

import com.autoconfig.dto.*;
import com.autoconfig.model.*;
import com.autoconfig.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PricingService {

    private final CarModelRepository    modelRepo;
    private final ColorRepository       colorRepo;
    private final LightTypeRepository   lightRepo;
    private final MirrorTypeRepository  mirrorRepo;
    private final TyreTypeRepository    tyreRepo;
    private final InteriorFeatureRepository featureRepo;
    private final LocationRepository    locationRepo;

    public PriceQuoteResponse calculateQuote(PriceQuoteRequest req) {
        CarModel    model    = modelRepo.findById(req.getModelId())
                .orElseThrow(() -> new RuntimeException("Model not found"));
        Color       color    = colorRepo.findById(req.getColorId())
                .orElseThrow(() -> new RuntimeException("Color not found"));
        LightType   light    = lightRepo.findById(req.getLightTypeId())
                .orElseThrow(() -> new RuntimeException("Light type not found"));
        MirrorType  mirror   = mirrorRepo.findById(req.getMirrorTypeId())
                .orElseThrow(() -> new RuntimeException("Mirror type not found"));
        TyreType    tyre     = tyreRepo.findById(req.getTyreTypeId())
                .orElseThrow(() -> new RuntimeException("Tyre type not found"));
        Location    location = locationRepo.findById(req.getLocationId())
                .orElseThrow(() -> new RuntimeException("Location not found"));

        List<InteriorFeature> features = new ArrayList<>();
        if (req.getFeatureIds() != null && !req.getFeatureIds().isEmpty()) {
            features = featureRepo.findAllById(req.getFeatureIds());
        }

        BigDecimal basePrice      = model.getBasePrice();
        BigDecimal colorPrice     = color.getPrice();
        BigDecimal lightPrice     = light.getPrice();
        BigDecimal mirrorPrice    = mirror.getPrice();
        BigDecimal tyrePrice      = tyre.getPrice();
        BigDecimal featuresPrice  = features.stream()
                .map(InteriorFeature::getPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal optionsSubtotal  = colorPrice.add(lightPrice).add(mirrorPrice)
                                                .add(tyrePrice).add(featuresPrice);
        BigDecimal subtotalBeforeTax = basePrice.add(optionsSubtotal);

        // RTO charge (fixed per city)
        BigDecimal rtoCharge = location.getRtoCharge();

        // Insurance = % of base price
        BigDecimal insurancePct    = location.getInsurancePct();
        BigDecimal insuranceAmount = basePrice
                .multiply(insurancePct)
                .divide(BigDecimal.valueOf(100), 0, RoundingMode.HALF_UP);

        // GST on ex-showroom
        BigDecimal taxRate   = location.getTaxRate();
        BigDecimal taxAmount = subtotalBeforeTax
                .multiply(taxRate)
                .divide(BigDecimal.valueOf(100), 0, RoundingMode.HALF_UP);

        BigDecimal totalOnRoad = subtotalBeforeTax
                .add(rtoCharge)
                .add(insuranceAmount)
                .add(taxAmount);

        List<PriceQuoteResponse.FeatureItem> featureItems = features.stream()
                .map(f -> new PriceQuoteResponse.FeatureItem(
                        f.getName(), f.getCategory().name(), f.getPrice()))
                .collect(Collectors.toList());

        return PriceQuoteResponse.builder()
                .modelName(model.getName())
                .modelVariant(model.getVariant())
                .segment(model.getSegment().name())
                .locationCity(location.getCity())
                .locationState(location.getState())
                .basePrice(basePrice)
                .colorPrice(colorPrice)
                .lightPrice(lightPrice)
                .mirrorPrice(mirrorPrice)
                .tyrePrice(tyrePrice)
                .featuresPrice(featuresPrice)
                .optionsSubtotal(optionsSubtotal)
                .subtotalBeforeTax(subtotalBeforeTax)
                .rtoCharge(rtoCharge)
                .insuranceAmount(insuranceAmount)
                .taxRate(taxRate)
                .taxAmount(taxAmount)
                .totalOnRoadPrice(totalOnRoad)
                .selectedFeatures(featureItems)
                .build();
    }
}
