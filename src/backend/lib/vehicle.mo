import List "mo:core/List";
import Types "../types/vehicle";

module {
  public func getAll(vehicles : List.List<Types.Vehicle>) : [Types.Vehicle] {
    vehicles.toArray();
  };

  // Seed initial demo vehicles onto the list (idempotent — only seeds if empty)
  public func seedDemoVehicles(vehicles : List.List<Types.Vehicle>) {
    if (not vehicles.isEmpty()) { return };
    let demos : [Types.Vehicle] = [
      { id = "veh-001"; vehicleType = "Ambulance";    lat = 13.0827; lng = 80.2707; status = "idle"; routeId = null },
      { id = "veh-002"; vehicleType = "FireTruck";    lat = 13.0900; lng = 80.2800; status = "idle"; routeId = null },
      { id = "veh-003"; vehicleType = "PoliceOfficer"; lat = 13.0750; lng = 80.2600; status = "idle"; routeId = null },
      { id = "veh-004"; vehicleType = "VIP";          lat = 13.0680; lng = 80.2850; status = "idle"; routeId = null },
    ];
    for (v in demos.values()) {
      vehicles.add(v);
    };
  };
};
