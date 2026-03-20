package com.autoconfig.service;

import com.autoconfig.dto.*;
import com.autoconfig.model.*;
import com.autoconfig.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository       orderRepo;
    private final CarModelRepository    modelRepo;
    private final ColorRepository       colorRepo;
    private final LightTypeRepository   lightRepo;
    private final MirrorTypeRepository  mirrorRepo;
    private final TyreTypeRepository    tyreRepo;
    private final InteriorFeatureRepository featureRepo;
    private final LocationRepository    locationRepo;
    private final PricingService        pricingService;

    @Transactional
    public Order createOrder(OrderRequest req) {
        String orderId = "AC-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        CarModel   model    = modelRepo.findById(req.getModelId()).orElseThrow();
        Color      color    = colorRepo.findById(req.getColorId()).orElseThrow();
        LightType  light    = lightRepo.findById(req.getLightTypeId()).orElseThrow();
        MirrorType mirror   = mirrorRepo.findById(req.getMirrorTypeId()).orElseThrow();
        TyreType   tyre     = tyreRepo.findById(req.getTyreTypeId()).orElseThrow();
        Location   location = locationRepo.findById(req.getLocationId()).orElseThrow();

        List<InteriorFeature> features = req.getFeatureIds() != null
                ? featureRepo.findAllById(req.getFeatureIds()) : List.of();

        // Re-use pricing engine
        PriceQuoteRequest priceReq = PriceQuoteRequest.builder()
                .modelId(req.getModelId()).colorId(req.getColorId())
                .lightTypeId(req.getLightTypeId()).mirrorTypeId(req.getMirrorTypeId())
                .tyreTypeId(req.getTyreTypeId())
                .featureIds(req.getFeatureIds())
                .locationId(req.getLocationId())
                .build();
        PriceQuoteResponse quote = pricingService.calculateQuote(priceReq);

        Order order = Order.builder()
                .id(orderId)
                .customerName(req.getCustomerName())
                .customerEmail(req.getCustomerEmail())
                .customerPhone(req.getCustomerPhone())
                .model(model).color(color).lightType(light)
                .mirrorType(mirror).tyreType(tyre).location(location)
                .features(features)
                .basePrice(quote.getBasePrice())
                .optionsPrice(quote.getOptionsSubtotal())
                .rtoCharge(quote.getRtoCharge())
                .insuranceAmount(quote.getInsuranceAmount())
                .taxAmount(quote.getTaxAmount())
                .totalPrice(quote.getTotalOnRoadPrice())
                .status(Order.Status.submitted)
                .createdAt(LocalDateTime.now())
                .build();

        return orderRepo.save(order);
    }

    public Optional<Order> getOrder(String id) { return orderRepo.findById(id); }
    public List<Order> getOrdersByEmail(String email) { return orderRepo.findByCustomerEmailOrderByCreatedAtDesc(email); }
}
