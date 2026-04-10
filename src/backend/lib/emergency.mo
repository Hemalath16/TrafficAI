import List "mo:core/List";
import Time "mo:core/Time";
import Int "mo:core/Int";
import Types "../types/emergency";
import RouteTypes "../types/route";
import Common "../types/common";
import RouteLib "../lib/route";

module {
  public func getAll(requests : List.List<Types.EmergencyRequest>) : [Types.EmergencyRequest] {
    requests.toArray();
  };

  public func create(
    requests : List.List<Types.EmergencyRequest>,
    vehicleType : Text,
    vehicleId : Text,
    originLat : Float,
    originLng : Float,
    destination : Text,
  ) : Text {
    let now = Time.now();
    let id = "emg-" # now.toText();
    let req : Types.EmergencyRequest = {
      id;
      vehicleType;
      vehicleId;
      originLat;
      originLng;
      destination;
      timestamp = now;
      status = "pending";
      routeId = null;
    };
    requests.add(req);
    id;
  };

  public func approve(
    requests : List.List<Types.EmergencyRequest>,
    routes : List.List<RouteTypes.ActiveRoute>,
    edgeCases : List.List<{ id : Text; lat : Float; lng : Float }>,
    requestId : Text,
    _assignedVehicleType : Text,
  ) : Common.Result<RouteTypes.ActiveRoute> {
    let found = requests.findIndex(func(r) { r.id == requestId });
    switch (found) {
      case null { #err("Emergency request not found: " # requestId) };
      case (?idx) {
        let req = requests.at(idx);
        if (req.status != "pending") {
          return #err("Request is not in pending state");
        };
        let ecArr = edgeCases.map<{ id : Text; lat : Float; lng : Float }, { lat : Float; lng : Float }>(
          func(ec) { { lat = ec.lat; lng = ec.lng } }
        ).toArray();
        let waypoints = RouteLib.computeWaypoints(req.originLat, req.originLng, req.destination, ecArr);
        let now = Time.now();
        let routeId = "route-" # now.toText();
        let route : RouteTypes.ActiveRoute = {
          id = routeId;
          vehicleId = req.vehicleId;
          origin = req.vehicleType # "-origin";
          destination = req.destination;
          waypoints;
          estimatedTime = 480;
          status = "active";
        };
        routes.add(route);
        requests.mapInPlace(
          func(r) {
            if (r.id == requestId) { { r with status = "approved"; routeId = ?routeId } } else { r }
          }
        );
        #ok(route);
      };
    };
  };

  public func deny(
    requests : List.List<Types.EmergencyRequest>,
    requestId : Text,
  ) : Common.Result<Text> {
    let found = requests.findIndex(func(r) { r.id == requestId });
    switch (found) {
      case null { #err("Emergency request not found: " # requestId) };
      case (?_idx) {
        requests.mapInPlace(
          func(r) {
            if (r.id == requestId) { { r with status = "denied" } } else { r }
          }
        );
        #ok(requestId);
      };
    };
  };
};
