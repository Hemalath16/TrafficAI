import List "mo:core/List";
import EmergencyTypes "types/emergency";
import UserTypes "types/user";
import EdgeTypes "types/edgecase";
import RouteTypes "types/route";
import VehicleTypes "types/vehicle";
import VehicleLib "lib/vehicle";
import EmergencyApi "mixins/emergency-api";
import UserApi "mixins/user-api";
import EdgeApi "mixins/edgecase-api";
import SystemApi "mixins/system-api";

actor {
  let emergencyRequests = List.empty<EmergencyTypes.EmergencyRequest>();
  let users = List.empty<UserTypes.User>();
  let edgeCases = List.empty<EdgeTypes.EdgeCase>();
  let activeRoutes = List.empty<RouteTypes.ActiveRoute>();
  let vehicles = List.empty<VehicleTypes.Vehicle>();

  // Seed demo vehicles on first run
  VehicleLib.seedDemoVehicles(vehicles);

  include EmergencyApi(emergencyRequests, activeRoutes, edgeCases);
  include UserApi(users);
  include EdgeApi(edgeCases);
  include SystemApi(emergencyRequests, edgeCases, activeRoutes, vehicles);
};
