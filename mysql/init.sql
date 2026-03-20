CREATE DATABASE IF NOT EXISTS autoconfig;
USE autoconfig;

-- ─────────────────────────────────────────────
-- CAR MODELS
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS car_models (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    name         VARCHAR(100) NOT NULL,
    variant      VARCHAR(100) NOT NULL,
    segment      ENUM('Hatchback','Sedan','SUV','MUV','Coupe','Truck') NOT NULL,
    base_price   DECIMAL(12,2) NOT NULL,
    description  TEXT,
    image_url    VARCHAR(500),
    active       BOOLEAN DEFAULT TRUE,
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ─────────────────────────────────────────────
-- COLORS
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS colors (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    name         VARCHAR(100) NOT NULL,
    hex_code     VARCHAR(10)  NOT NULL,
    finish       ENUM('Solid','Metallic','Pearl','Matte') DEFAULT 'Solid',
    price        DECIMAL(10,2) NOT NULL DEFAULT 0,
    active       BOOLEAN DEFAULT TRUE
);

-- ─────────────────────────────────────────────
-- LIGHT TYPES
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS light_types (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    name         VARCHAR(100) NOT NULL,
    description  VARCHAR(255),
    price        DECIMAL(10,2) NOT NULL DEFAULT 0,
    active       BOOLEAN DEFAULT TRUE
);

-- ─────────────────────────────────────────────
-- MIRROR TYPES
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS mirror_types (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    name         VARCHAR(100) NOT NULL,
    description  VARCHAR(255),
    price        DECIMAL(10,2) NOT NULL DEFAULT 0,
    active       BOOLEAN DEFAULT TRUE
);

-- ─────────────────────────────────────────────
-- TYRE TYPES
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS tyre_types (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    name         VARCHAR(100) NOT NULL,
    size         VARCHAR(50),
    brand        VARCHAR(100),
    description  VARCHAR(255),
    price        DECIMAL(10,2) NOT NULL DEFAULT 0,
    active       BOOLEAN DEFAULT TRUE
);

-- ─────────────────────────────────────────────
-- INTERIOR FEATURES / FACILITIES
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS interior_features (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    name         VARCHAR(100) NOT NULL,
    category     ENUM('Comfort','Safety','Infotainment','Convenience','Luxury') NOT NULL,
    description  VARCHAR(255),
    price        DECIMAL(10,2) NOT NULL DEFAULT 0,
    active       BOOLEAN DEFAULT TRUE
);

-- ─────────────────────────────────────────────
-- LOCATIONS (for regional pricing & tax)
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS locations (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    city          VARCHAR(100) NOT NULL,
    state         VARCHAR(100) NOT NULL,
    country       VARCHAR(100) NOT NULL DEFAULT 'India',
    tax_rate      DECIMAL(5,2) NOT NULL COMMENT 'GST/Tax percentage',
    rto_charge    DECIMAL(10,2) NOT NULL DEFAULT 0 COMMENT 'Registration & Road Tax',
    insurance_pct DECIMAL(5,2) NOT NULL DEFAULT 3.5 COMMENT '% of base price',
    active        BOOLEAN DEFAULT TRUE
);

-- ─────────────────────────────────────────────
-- MODEL ↔ COLOR compatibility (optional, if some colors not available for certain models)
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS model_colors (
    model_id  INT,
    color_id  INT,
    PRIMARY KEY (model_id, color_id),
    FOREIGN KEY (model_id) REFERENCES car_models(id),
    FOREIGN KEY (color_id) REFERENCES colors(id)
);

-- ─────────────────────────────────────────────
-- ORDERS / CONFIGURATIONS
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS orders (
    id                 VARCHAR(20) PRIMARY KEY,
    customer_name      VARCHAR(200) NOT NULL,
    customer_email     VARCHAR(200) NOT NULL,
    customer_phone     VARCHAR(20),
    model_id           INT,
    color_id           INT,
    light_type_id      INT,
    mirror_type_id     INT,
    tyre_type_id       INT,
    location_id        INT,
    base_price         DECIMAL(12,2),
    options_price      DECIMAL(12,2),
    rto_charge         DECIMAL(10,2),
    insurance_amount   DECIMAL(10,2),
    tax_amount         DECIMAL(12,2),
    total_price        DECIMAL(12,2),
    status             ENUM('draft','submitted','confirmed','cancelled') DEFAULT 'draft',
    created_at         TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (model_id)       REFERENCES car_models(id),
    FOREIGN KEY (color_id)       REFERENCES colors(id),
    FOREIGN KEY (light_type_id)  REFERENCES light_types(id),
    FOREIGN KEY (mirror_type_id) REFERENCES mirror_types(id),
    FOREIGN KEY (tyre_type_id)   REFERENCES tyre_types(id),
    FOREIGN KEY (location_id)    REFERENCES locations(id)
);

-- Junction: order ↔ interior features (many-to-many)
CREATE TABLE IF NOT EXISTS order_features (
    order_id   VARCHAR(20),
    feature_id INT,
    PRIMARY KEY (order_id, feature_id),
    FOREIGN KEY (order_id)   REFERENCES orders(id),
    FOREIGN KEY (feature_id) REFERENCES interior_features(id)
);

-- ═══════════════════════════════════════════════
-- SEED DATA
-- ═══════════════════════════════════════════════

-- Car Models
INSERT INTO car_models (name, variant, segment, base_price, description) VALUES
('Nexon',       'XE',       'SUV',      799000,  'Compact SUV with bold styling and 5-star safety'),
('Nexon',       'XZ+ Dark', 'SUV',      1320000, 'Top-spec Nexon with Dark Edition styling'),
('Harrier',     'XE',       'SUV',      1499000, 'Premium SUV with panoramic sunroof'),
('Harrier',     'XZA+',     'SUV',      2499000, 'Fully-loaded Harrier with ADAS'),
('Tiago',       'XE',       'Hatchback',499000,  'Feature-rich hatchback for city driving'),
('Tiago',       'XZ+ CNG',  'Hatchback',720000,  'Eco-friendly CNG hatchback'),
('Tigor',       'XE',       'Sedan',    599000,  'Stylish sedan with touchscreen infotainment'),
('Tigor',       'XZA+',     'Sedan',    890000,  'Top-spec Tigor with sunroof'),
('Safari',      'XE',       'MUV',      1599000, '7-seater MUV with commanding road presence'),
('Safari',      'XZA+ AWD', 'MUV',      2799000, 'Adventure-ready Safari with AWD'),
('Punch',       'Pure',     'SUV',      599000,  'Micro SUV with SUV DNA'),
('Punch',       'Creative+','SUV',      900000,  'Top Punch with all features'),
('Altroz',      'XE',       'Hatchback',599000,  'Premium hatchback with 5-star GNCAP'),
('Curvv',       'Creative+','Coupe',    1799000, 'India''s first coupe SUV'),
('Curvv EV',    'Long Range','Coupe',   2199000, 'Electric coupe SUV with 585km range');

-- Colors
INSERT INTO colors (name, hex_code, finish, price) VALUES
('Pure Grey',          '#9E9E9E', 'Metallic', 0),
('Oberon Black',       '#1A1A1A', 'Solid',    0),
('Pristine White',     '#F5F5F5', 'Pearl',    15000),
('Calgary White Gold', '#E8DCC8', 'Pearl',    25000),
('Flame Red',          '#CC2200', 'Metallic', 15000),
('Daytona Grey',       '#6B6B6B', 'Metallic', 20000),
('Lucid Amber',        '#D4860A', 'Metallic', 20000),
('Tropical Mist',      '#A8C5B0', 'Pearl',    25000),
('Atlas Black',        '#2C2C2C', 'Matte',    35000),
('Coral Red',          '#E8472A', 'Pearl',    30000);

-- Assign all colors to all models (simplified)
INSERT INTO model_colors (model_id, color_id)
SELECT m.id, c.id FROM car_models m CROSS JOIN colors c;

-- Light Types
INSERT INTO light_types (name, description, price) VALUES
('Halogen Headlamps',          'Standard halogen with manual leveling',                 0),
('Projector Headlamps',        'Focused beam projector lamps',                          8000),
('LED Headlamps',              'Full LED headlamps with DRL',                           25000),
('LED with Auto High Beam',    'LED headlamps with intelligent auto-dimming',           35000),
('Matrix LED',                 'Adaptive matrix LEDs that individually control beams',  55000),
('Laser Headlamps',            'Ultra-bright laser technology for highways',            75000);

-- Mirror Types
INSERT INTO mirror_types (name, description, price) VALUES
('Manual Mirrors',                   'Manual adjust, no folding',                                     0),
('Power Adjust Mirrors',             'Electrically adjustable via cabin controls',                    5000),
('Power Fold + Adjust',              'Electric fold + adjust with turn indicators',                   12000),
('Auto-Fold with Memory',            'Auto folds on lock, remembers position per driver',             20000),
('360° Camera + Blind Spot',         'Integrated camera with blind-spot alert',                       35000),
('IRVM Auto-Dimming + 360 Cam',      'Auto-dimming rear mirror plus full 360° surround camera',       50000);

-- Tyre Types
INSERT INTO tyre_types (name, size, brand, description, price) VALUES
('Standard Radial',        '185/65 R15', 'Bridgestone', 'All-season standard radial',                    0),
('Performance Radial',     '195/65 R15', 'MRF',         'Better grip and handling performance',          8000),
('All-Terrain',            '215/65 R16', 'Apollo',      'SUV-grade all-terrain capability',              18000),
('Run-Flat',               '205/55 R16', 'Continental', 'Continue driving up to 80km after puncture',    30000),
('Low-Profile Sport',      '225/45 R17', 'Michelin',    'Wide low-profile for sporty road feel',         40000),
('All-Season Premium',     '235/55 R18', 'Pirelli',     'Premium all-season with noise cancellation',    55000);

-- Interior Features
INSERT INTO interior_features (name, category, description, price) VALUES
-- Comfort
('Dual-Zone Climate Control',   'Comfort',      'Independent temperature zones for driver & passenger',  18000),
('Ventilated Front Seats',      'Comfort',      'Perforated seats with airflow for hot climates',        22000),
('Heated Rear Seats',           'Comfort',      'Rear bench seat heating for cold climates',             15000),
('Air Purifier',                'Comfort',      'Cabin air purifier with AQI display',                   8000),
('Panoramic Sunroof',           'Comfort',      'Large glass roof with electric tilt & slide',           45000),
-- Safety
('6 Airbags',                   'Safety',       'Driver, passenger, side & curtain airbags',             20000),
('ADAS Level 2',                'Safety',       'Forward collision warning, lane assist, AEB',           55000),
('360° Surround View Camera',   'Safety',       'Bird''s-eye view camera for parking',                   25000),
('Tyre Pressure Monitor',       'Safety',       'Real-time tyre pressure in all 4 wheels',               8000),
('Hill Hold & Descent Control', 'Safety',       'Assists on steep inclines and descents',                12000),
-- Infotainment
('10.25" Floating Touchscreen', 'Infotainment', 'Large floating screen with wireless AA & CP',           30000),
('JBL Premium Sound System',    'Infotainment', '9-speaker JBL with subwoofer',                          35000),
('Head-Up Display',             'Infotainment', 'Key info projected on windshield',                      20000),
('Wireless Charging Pad',       'Infotainment', '15W wireless phone charging',                           6000),
('Connected Car Tech',          'Infotainment', 'iRA connected car with remote app control',             15000),
-- Convenience
('Hands-Free Boot Opening',     'Convenience',  'Kick gesture under rear bumper to open boot',           10000),
('Push Button Start',           'Convenience',  'Keyless start with smart key',                          8000),
('Automatic Headlamps & Wipers','Convenience',  'Auto on/off for headlamps and rain-sensing wipers',     7000),
('Powered Driver Seat',         'Convenience',  '6-way power adjustable driver seat',                    18000),
-- Luxury
('Leather Upholstery',          'Luxury',       'Full leather seat covers with contrast stitching',      30000),
('Ambient Lighting 64-color',   'Luxury',       '64-color ambient interior lighting system',             15000),
('Fragrance System',            'Luxury',       'Integrated cabin perfume dispenser',                    12000),
('Rear Entertainment Screens',  'Luxury',       'Dual HD screens on rear headrests',                     40000);

-- Locations with Tax + RTO
INSERT INTO locations (city, state, country, tax_rate, rto_charge, insurance_pct) VALUES
('Mumbai',      'Maharashtra',  'India', 28.00, 85000, 3.5),
('Delhi',       'Delhi',        'India', 28.00, 80000, 3.5),
('Bangalore',   'Karnataka',    'India', 28.00, 78000, 3.5),
('Chennai',     'Tamil Nadu',   'India', 28.00, 72000, 3.5),
('Hyderabad',   'Telangana',    'India', 28.00, 75000, 3.5),
('Kolkata',     'West Bengal',  'India', 28.00, 70000, 3.5),
('Pune',        'Maharashtra',  'India', 28.00, 82000, 3.5),
('Ahmedabad',   'Gujarat',      'India', 28.00, 68000, 3.5),
('Jaipur',      'Rajasthan',    'India', 28.00, 65000, 3.5),
('Lucknow',     'Uttar Pradesh','India', 28.00, 67000, 3.5),
('Chandigarh',  'Punjab',       'India', 28.00, 60000, 3.5),
('Kochi',       'Kerala',       'India', 28.00, 71000, 3.5);
