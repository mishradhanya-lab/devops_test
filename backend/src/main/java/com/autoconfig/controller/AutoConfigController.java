package com.autoconfig.controller;

import com.autoconfig.dto.*;
import com.autoconfig.model.*;
import com.autoconfig.repository.*;
import com.autoconfig.service.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequiredArgsConstructor
public class AutoConfigController {

    private final CarModelRepository    modelRepo;
    private final ColorRepository       colorRepo;
    private final LightTypeRepository   lightRepo;
    private final MirrorTypeRepository  mirrorRepo;
    private final TyreTypeRepository    tyreRepo;
    private final InteriorFeatureRepository featureRepo;
    private final LocationRepository    locationRepo;
    private final PricingService        pricingService;
    private final OrderService          orderService;

    // ── Catalog Endpoints ─────────────────────────────────

    @GetMapping("/models")
    public List<CarModel> getModels() { return modelRepo.findByActiveTrue(); }

    @GetMapping("/colors")
    public List<Color> getColors() { return colorRepo.findByActiveTrue(); }

    @GetMapping("/lights")
    public List<LightType> getLights() { return lightRepo.findByActiveTrue(); }

    @GetMapping("/mirrors")
    public List<MirrorType> getMirrors() { return mirrorRepo.findByActiveTrue(); }

    @GetMapping("/tyres")
    public List<TyreType> getTyres() { return tyreRepo.findByActiveTrue(); }

    @GetMapping("/features")
    public List<InteriorFeature> getFeatures() { return featureRepo.findByActiveTrueOrderByCategory(); }

    @GetMapping("/locations")
    public List<Location> getLocations() { return locationRepo.findByActiveTrueOrderByCity(); }

    // ── Price Quote ──────────────────────────────────────

    @PostMapping("/quote")
    public ResponseEntity<PriceQuoteResponse> getQuote(@RequestBody PriceQuoteRequest req) {
        try {
            return ResponseEntity.ok(pricingService.calculateQuote(req));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // ── Order ────────────────────────────────────────────

    @PostMapping("/orders")
    public ResponseEntity<?> createOrder(@Valid @RequestBody OrderRequest req) {
        try {
            Order order = orderService.createOrder(req);
            return ResponseEntity.ok(Map.of(
                "orderId",    order.getId(),
                "status",     order.getStatus(),
                "totalPrice", order.getTotalPrice(),
                "message",    "Order submitted successfully!"
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/orders/{id}")
    public ResponseEntity<?> getOrder(@PathVariable String id) {
        return orderService.getOrder(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // ── Admin: Add Options ───────────────────────────────

    @PostMapping("/admin/models")
    public CarModel addModel(@RequestBody CarModel model) {
        model.setActive(true); return modelRepo.save(model);
    }

    @PostMapping("/admin/colors")
    public Color addColor(@RequestBody Color color) {
        color.setActive(true); return colorRepo.save(color);
    }

    @PostMapping("/admin/lights")
    public LightType addLight(@RequestBody LightType lt) {
        lt.setActive(true); return lightRepo.save(lt);
    }

    @PostMapping("/admin/mirrors")
    public MirrorType addMirror(@RequestBody MirrorType mt) {
        mt.setActive(true); return mirrorRepo.save(mt);
    }

    @PostMapping("/admin/tyres")
    public TyreType addTyre(@RequestBody TyreType tt) {
        tt.setActive(true); return tyreRepo.save(tt);
    }

    @PostMapping("/admin/features")
    public InteriorFeature addFeature(@RequestBody InteriorFeature f) {
        f.setActive(true); return featureRepo.save(f);
    }

    @PostMapping("/admin/locations")
    public Location addLocation(@RequestBody Location l) {
        l.setActive(true); return locationRepo.save(l);
    }

    @GetMapping("/health")
    public Map<String, String> health() { return Map.of("status", "UP", "service", "AutoConfig Backend"); }
}
