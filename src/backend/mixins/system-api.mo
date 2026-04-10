import List "mo:core/List";
import EmergencyTypes "../types/emergency";
import EdgeTypes "../types/edgecase";
import RouteTypes "../types/route";
import VehicleTypes "../types/vehicle";
import EmergencyLib "../lib/emergency";
import EdgeLib "../lib/edgecase";
import RouteLib "../lib/route";
import VehicleLib "../lib/vehicle";

mixin (
  emergencyRequests : List.List<EmergencyTypes.EmergencyRequest>,
  edgeCases : List.List<EdgeTypes.EdgeCase>,
  activeRoutes : List.List<RouteTypes.ActiveRoute>,
  vehicles : List.List<VehicleTypes.Vehicle>,
) {
  public query func getActiveRoutes() : async [RouteTypes.ActiveRoute] {
    RouteLib.getAll(activeRoutes);
  };

  public query func getVehicles() : async [VehicleTypes.Vehicle] {
    VehicleLib.getAll(vehicles);
  };

  public query func getSystemState() : async {
    emergencyRequests : [EmergencyTypes.EmergencyRequest];
    edgeCases : [EdgeTypes.EdgeCase];
    activeRoutes : [RouteTypes.ActiveRoute];
    vehicles : [VehicleTypes.Vehicle];
  } {
    {
      emergencyRequests = EmergencyLib.getAll(emergencyRequests);
      edgeCases = EdgeLib.getAll(edgeCases);
      activeRoutes = RouteLib.getAll(activeRoutes);
      vehicles = VehicleLib.getAll(vehicles);
    };
  };
};
