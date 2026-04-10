import List "mo:core/List";
import EmergencyTypes "../types/emergency";
import RouteTypes "../types/route";
import EdgeTypes "../types/edgecase";
import Common "../types/common";
import EmergencyLib "../lib/emergency";

mixin (
  emergencyRequests : List.List<EmergencyTypes.EmergencyRequest>,
  activeRoutes : List.List<RouteTypes.ActiveRoute>,
  edgeCases : List.List<EdgeTypes.EdgeCase>,
) {
  public query func getEmergencyRequests() : async [EmergencyTypes.EmergencyRequest] {
    EmergencyLib.getAll(emergencyRequests);
  };

  public func createEmergencyRequest(
    vehicleType : Text,
    vehicleId : Text,
    originLat : Float,
    originLng : Float,
    destination : Text,
  ) : async Text {
    EmergencyLib.create(emergencyRequests, vehicleType, vehicleId, originLat, originLng, destination);
  };

  public func approveEmergencyRequest(
    requestId : Text,
    assignedVehicleType : Text,
  ) : async Common.Result<RouteTypes.ActiveRoute> {
    let ecSimple = edgeCases.map<EdgeTypes.EdgeCase, { id : Text; lat : Float; lng : Float }>(
      func(ec) { { id = ec.id; lat = ec.lat; lng = ec.lng } }
    );
    EmergencyLib.approve(emergencyRequests, activeRoutes, ecSimple, requestId, assignedVehicleType);
  };

  public func denyEmergencyRequest(requestId : Text) : async Common.Result<Text> {
    EmergencyLib.deny(emergencyRequests, requestId);
  };
};
