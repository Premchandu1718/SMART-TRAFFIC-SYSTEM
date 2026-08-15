package com.prem.smarttrafficsystem.config;

import com.prem.smarttrafficsystem.entity.*;
import com.prem.smarttrafficsystem.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Random;

@Component
public class DataSeeder implements CommandLineRunner {

    private final TrafficLogRepository trafficLogRepository;
    private final BusRouteRepository busRouteRepository;
    private final BusRepository busRepository;
    private final TrafficSignalRepository signalRepository;
    private final ParkingRepository parkingRepository;
    private final HospitalRepository hospitalRepository;
    private final EmergencyVehicleRepository emergencyVehicleRepository;
    private final Random random = new Random();

    public DataSeeder(TrafficLogRepository trafficLogRepository, BusRouteRepository busRouteRepository,
                      BusRepository busRepository, TrafficSignalRepository signalRepository,
                      ParkingRepository parkingRepository, HospitalRepository hospitalRepository,
                      EmergencyVehicleRepository emergencyVehicleRepository) {
        this.trafficLogRepository = trafficLogRepository;
        this.busRouteRepository = busRouteRepository;
        this.busRepository = busRepository;
        this.signalRepository = signalRepository;
        this.parkingRepository = parkingRepository;
        this.hospitalRepository = hospitalRepository;
        this.emergencyVehicleRepository = emergencyVehicleRepository;
    }

    private record ZoneSeed(String sensorId, String name, String road, String zone, double lat, double lng) {}
    private record StopSeed(String name, double lat, double lng) {}
    private record RouteSeed(String routeId, String name, double fare, int frequency, List<StopSeed> stops) {}
    private record SignalSeed(String signalId, String name, String road, String junction, double lat, double lng) {}
    private record ParkingSeed(String parkingId, String name, String address, double lat, double lng, int total, double hourly) {}
    private record HospitalSeed(String name, String address, double lat, double lng, String phone, int beds, boolean trauma, List<String> specialties) {}
    private record VehicleSeed(String vehicleId, String callSign, EmergencyVehicleType type, double lat, double lng) {}

    @Override
    public void run(String... args) {
        seedTrafficLogs();
        List<BusRoute> routes = seedRoutes();
        seedBuses(routes);
        seedSignals();
        seedParking();
        seedHospitals();
        seedEmergencyVehicles();
    }

    private void seedTrafficLogs() {
        if (trafficLogRepository.count() > 0) return;

        List<ZoneSeed> zones = List.of(
                new ZoneSeed("SEN-001", "Gachibowli Junction", "Outer Ring Road", "Gachibowli", 17.4401, 78.3489),
                new ZoneSeed("SEN-002", "Madhapur Circle", "HITEC City Road", "Madhapur", 17.4483, 78.3915),
                new ZoneSeed("SEN-003", "Secunderabad Station", "SP Road", "Secunderabad", 17.4399, 78.4983),
                new ZoneSeed("SEN-004", "Begumpet Crossroad", "Begumpet Road", "Begumpet", 17.4400, 78.4650),
                new ZoneSeed("SEN-005", "Uppal Ring Road", "NH65", "Uppal", 17.4020, 78.5590),
                new ZoneSeed("SEN-006", "Malkajgiri Junction", "Malkajgiri Main Road", "Malkajgiri", 17.4530, 78.5290),
                new ZoneSeed("SEN-007", "LB Nagar Signal", "Nagarjuna Sagar Road", "LB Nagar", 17.3465, 78.5520),
                new ZoneSeed("SEN-008", "Kukatpally Y-Junction", "KPHB Road", "Kukatpally", 17.4849, 78.4108),
                new ZoneSeed("SEN-009", "Ameerpet Metro", "SR Nagar Road", "Ameerpet", 17.4374, 78.4482),
                new ZoneSeed("SEN-010", "Kondapur Crossing", "Botanical Garden Road", "Kondapur", 17.4615, 78.3627),
                new ZoneSeed("SEN-011", "Miyapur Terminal", "NH9", "Miyapur", 17.4966, 78.3540),
                new ZoneSeed("SEN-012", "Dilsukhnagar Junction", "Chaitanyapuri Road", "Dilsukhnagar", 17.3687, 78.5247)
        );

        CongestionLevel[] levels = CongestionLevel.values();
        LocalDateTime now = LocalDateTime.now();

        for (ZoneSeed z : zones) {
            for (int hoursAgo = 23; hoursAgo >= 0; hoursAgo--) {
                TrafficLog log = new TrafficLog();
                log.setSensorId(z.sensorId());

                TrafficLocation location = new TrafficLocation();
                location.setName(z.name());
                location.setRoad(z.road());
                location.setZone(z.zone());
                location.setCoordinates(new Coordinates(z.lat(), z.lng()));
                log.setLocation(location);

                int hourOfDay = now.minusHours(hoursAgo).getHour();
                boolean isRushHour = (hourOfDay >= 8 && hourOfDay <= 10) || (hourOfDay >= 17 && hourOfDay <= 20);
                CongestionLevel level = isRushHour
                        ? levels[2 + random.nextInt(2)]
                        : levels[random.nextInt(3)];

                int vehicleCount = 20 + random.nextInt(180);
                double avgSpeed = switch (level) {
                    case FREE -> 40 + random.nextInt(20);
                    case MODERATE -> 25 + random.nextInt(15);
                    case HEAVY -> 10 + random.nextInt(15);
                    case SEVERE -> random.nextInt(10);
                };
                int score = switch (level) {
                    case FREE -> random.nextInt(25);
                    case MODERATE -> 25 + random.nextInt(25);
                    case HEAVY -> 50 + random.nextInt(25);
                    case SEVERE -> 75 + random.nextInt(25);
                };

                TrafficMetrics metrics = new TrafficMetrics();
                metrics.setVehicleCount(vehicleCount);
                metrics.setAverageSpeed(avgSpeed);
                metrics.setCongestionLevel(level);
                metrics.setCongestionScore(score);
                metrics.setWaitTime(level == CongestionLevel.SEVERE ? 60 + random.nextInt(60) : random.nextInt(30));
                log.setMetrics(metrics);

                log.setTimestamp(now.minusHours(hoursAgo));
                trafficLogRepository.save(log);
            }
        }
    }

    private List<BusRoute> seedRoutes() {
        if (busRouteRepository.count() > 0) return busRouteRepository.findAll();

        List<RouteSeed> routeSeeds = List.of(
                new RouteSeed("RT-001", "City Center - Airport", 25, 15, List.of(
                        new StopSeed("City Center", 17.3850, 78.4867),
                        new StopSeed("Ameerpet", 17.4374, 78.4482),
                        new StopSeed("Begumpet", 17.4400, 78.4650),
                        new StopSeed("Secunderabad", 17.4399, 78.4983),
                        new StopSeed("Shamshabad Airport", 17.2403, 78.4294)
                )),
                new RouteSeed("RT-002", "Gachibowli - Secunderabad", 20, 10, List.of(
                        new StopSeed("Gachibowli", 17.4401, 78.3489),
                        new StopSeed("Kondapur", 17.4615, 78.3627),
                        new StopSeed("Madhapur", 17.4483, 78.3915),
                        new StopSeed("Begumpet", 17.4400, 78.4650),
                        new StopSeed("Secunderabad", 17.4399, 78.4983)
                )),
                new RouteSeed("RT-003", "Kukatpally - Dilsukhnagar", 18, 12, List.of(
                        new StopSeed("Kukatpally", 17.4849, 78.4108),
                        new StopSeed("Ameerpet", 17.4374, 78.4482),
                        new StopSeed("Malakpet", 17.3753, 78.4983),
                        new StopSeed("Dilsukhnagar", 17.3687, 78.5247)
                )),
                new RouteSeed("RT-004", "Miyapur - LB Nagar", 22, 20, List.of(
                        new StopSeed("Miyapur", 17.4966, 78.3540),
                        new StopSeed("Kukatpally", 17.4849, 78.4108),
                        new StopSeed("Ameerpet", 17.4374, 78.4482),
                        new StopSeed("Malakpet", 17.3753, 78.4983),
                        new StopSeed("LB Nagar", 17.3465, 78.5520)
                ))
        );

        List<BusRoute> saved = new java.util.ArrayList<>();
        for (RouteSeed rs : routeSeeds) {
            BusRoute route = new BusRoute();
            route.setRouteId(rs.routeId());
            route.setName(rs.name());
            route.setFare(rs.fare());
            route.setFrequency(rs.frequency());

            int order = 0;
            for (StopSeed ss : rs.stops()) {
                RouteStop stop = new RouteStop();
                stop.setName(ss.name());
                stop.setCoordinates(new Coordinates(ss.lat(), ss.lng()));
                stop.setStopOrder(order++);
                stop.setRoute(route);
                route.getStops().add(stop);
            }
            saved.add(busRouteRepository.save(route));
        }
        return saved;
    }

    private void seedBuses(List<BusRoute> routes) {
        if (busRepository.count() > 0 || routes.isEmpty()) return;

        String[] regPlates = {"TS-09-EA-1234", "TS-09-EA-5678", "TS-09-EA-9012", "TS-09-EA-3456",
                "TS-09-EA-7890", "TS-09-EA-2345", "TS-09-EA-6789", "TS-09-EA-0123"};

        int busNum = 1;
        for (BusRoute route : routes) {
            for (int i = 0; i < 2; i++) {
                Bus bus = new Bus();
                bus.setBusId(String.format("BUS-%03d", busNum));
                bus.setRegistrationPlate(regPlates[(busNum - 1) % regPlates.length]);
                bus.setMake("Ashok Leyland");
                bus.setModel("Viking");
                bus.setAssignedRoute(route);
                bus.setStatus(BusStatus.ACTIVE);

                RouteStop firstStop = route.getStops().isEmpty() ? null : route.getStops().get(0);
                if (firstStop != null) {
                    bus.setCurrentLocation(new Coordinates(firstStop.getCoordinates().getLat(), firstStop.getCoordinates().getLng()));
                    bus.setNextStop(route.getStops().size() > 1 ? route.getStops().get(1).getName() : firstStop.getName());
                }
                bus.setCurrentSpeed(15 + random.nextInt(30));
                bus.setCurrentPassengers(random.nextInt(40));

                busRepository.save(bus);
                busNum++;
            }
        }
    }

    private void seedSignals() {
        if (signalRepository.count() > 0) return;

        List<SignalSeed> seeds = List.of(
                new SignalSeed("SIG-001", "Gachibowli Junction Signal", "Outer Ring Road", "Gachibowli X Road", 17.4401, 78.3489),
                new SignalSeed("SIG-002", "Madhapur Circle Signal", "HITEC City Road", "Madhapur Circle", 17.4483, 78.3915),
                new SignalSeed("SIG-003", "Secunderabad Signal", "SP Road", "Secunderabad Junction", 17.4399, 78.4983),
                new SignalSeed("SIG-004", "Begumpet Signal", "Begumpet Road", "Begumpet Crossroad", 17.4400, 78.4650),
                new SignalSeed("SIG-005", "Ameerpet Signal", "SR Nagar Road", "Ameerpet Metro", 17.4374, 78.4482),
                new SignalSeed("SIG-006", "Kukatpally Signal", "KPHB Road", "Kukatpally Y-Junction", 17.4849, 78.4108),
                new SignalSeed("SIG-007", "LB Nagar Signal", "Nagarjuna Sagar Road", "LB Nagar Junction", 17.3465, 78.5520),
                new SignalSeed("SIG-008", "Dilsukhnagar Signal", "Chaitanyapuri Road", "Dilsukhnagar X Road", 17.3687, 78.5247),
                new SignalSeed("SIG-009", "Miyapur Signal", "NH9", "Miyapur Terminal", 17.4966, 78.3540),
                new SignalSeed("SIG-010", "Uppal Signal", "NH65", "Uppal Ring Road", 17.4020, 78.5590)
        );

        SignalPhase[] phases = SignalPhase.values();
        for (SignalSeed s : seeds) {
            TrafficSignal signal = new TrafficSignal();
            signal.setSignalId(s.signalId());
            signal.setName(s.name());

            SignalLocation location = new SignalLocation();
            location.setRoad(s.road());
            location.setJunction(s.junction());
            location.setCoordinates(new Coordinates(s.lat(), s.lng()));
            signal.setLocation(location);

            signal.setCurrentPhase(phases[random.nextInt(phases.length)]);
            signal.setStatus(SignalStatus.ONLINE);
            signalRepository.save(signal);
        }
    }

    private void seedParking() {
        if (parkingRepository.count() > 0) return;

        List<ParkingSeed> seeds = List.of(
                new ParkingSeed("PARK-001", "City Center Parking", "City Center Mall, Hyderabad", 17.3850, 78.4867, 200, 20),
                new ParkingSeed("PARK-002", "Hitech City Parking", "HITEC City Road, Madhapur", 17.4483, 78.3915, 350, 30),
                new ParkingSeed("PARK-003", "Secunderabad Station Parking", "SP Road, Secunderabad", 17.4399, 78.4983, 150, 15),
                new ParkingSeed("PARK-004", "Ameerpet Metro Parking", "SR Nagar Road, Ameerpet", 17.4374, 78.4482, 100, 10)
        );

        for (ParkingSeed p : seeds) {
            Parking lot = new Parking();
            lot.setParkingId(p.parkingId());
            lot.setName(p.name());
            lot.setType(ParkingType.MULTI_STORY);
            lot.setStatus(ParkingStatus.OPEN);

            ParkingLocation location = new ParkingLocation();
            location.setAddress(p.address());
            location.setCoordinates(new Coordinates(p.lat(), p.lng()));
            lot.setLocation(location);

            int occupied = random.nextInt(p.total() / 2);
            ParkingCapacity capacity = new ParkingCapacity();
            capacity.setTotal(p.total());
            capacity.setAvailable(p.total() - occupied);
            capacity.setReserved(p.total() / 20);
            capacity.setDisabled(p.total() / 25);
            capacity.setEv(p.total() / 20);
            lot.setCapacity(capacity);

            Pricing pricing = new Pricing();
            pricing.setHourly(BigDecimal.valueOf(p.hourly()));
            pricing.setDaily(BigDecimal.valueOf(p.hourly() * 8));
            lot.setPricing(pricing);

            parkingRepository.save(lot);
        }
    }

    private void seedHospitals() {
        if (hospitalRepository.count() > 0) return;

        List<HospitalSeed> seeds = List.of(
                new HospitalSeed("Apollo Hospitals", "Jubilee Hills, Hyderabad", 17.4239, 78.4183, "040-23607777", 40, true, List.of("Cardiology", "Trauma", "Neurology")),
                new HospitalSeed("Yashoda Hospitals", "Somajiguda, Hyderabad", 17.4180, 78.4600, "040-45674567", 35, true, List.of("Emergency", "Orthopedics")),
                new HospitalSeed("KIMS Hospital", "Kondapur, Hyderabad", 17.4615, 78.3627, "040-44885000", 50, true, List.of("Trauma", "General Medicine")),
                new HospitalSeed("Care Hospitals", "Banjara Hills, Hyderabad", 17.4156, 78.4480, "040-61651000", 30, false, List.of("Pediatrics", "General Medicine"))
        );

        for (HospitalSeed h : seeds) {
            Hospital hospital = new Hospital();
            hospital.setName(h.name());
            hospital.setAddress(h.address());
            hospital.setCoordinates(new Coordinates(h.lat(), h.lng()));
            hospital.setPhone(h.phone());
            hospital.setErStatus(ErStatus.OPEN);
            hospital.setAvailableBeds(h.beds());
            hospital.setTraumaCapability(h.trauma());
            hospital.setSpecialties(h.specialties());
            hospitalRepository.save(hospital);
        }
    }

    private void seedEmergencyVehicles() {
        if (emergencyVehicleRepository.count() > 0) return;

        List<VehicleSeed> seeds = List.of(
                new VehicleSeed("AMB-001", "Alpha-1", EmergencyVehicleType.AMBULANCE, 17.4239, 78.4183),
                new VehicleSeed("AMB-002", "Alpha-2", EmergencyVehicleType.AMBULANCE, 17.4180, 78.4600),
                new VehicleSeed("FIRE-001", "Bravo-1", EmergencyVehicleType.FIRE_TRUCK, 17.4483, 78.3915),
                new VehicleSeed("FIRE-002", "Bravo-2", EmergencyVehicleType.FIRE_TRUCK, 17.3850, 78.4867),
                new VehicleSeed("PCAR-001", "Charlie-1", EmergencyVehicleType.POLICE_CAR, 17.4374, 78.4482),
                new VehicleSeed("PCAR-002", "Charlie-2", EmergencyVehicleType.POLICE_CAR, 17.4849, 78.4108),
                new VehicleSeed("RESC-001", "Delta-1", EmergencyVehicleType.RESCUE_UNIT, 17.4399, 78.4983)
        );

        for (VehicleSeed v : seeds) {
            EmergencyVehicle vehicle = new EmergencyVehicle();
            vehicle.setVehicleId(v.vehicleId());
            vehicle.setCallSign(v.callSign());
            vehicle.setType(v.type());
            vehicle.setStatus(EmergencyVehicleStatus.AVAILABLE);
            vehicle.setCurrentLocation(new Coordinates(v.lat(), v.lng()));
            emergencyVehicleRepository.save(vehicle);
        }
    }
}