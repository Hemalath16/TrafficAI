import List "mo:core/List";
import Types "../types/route";
import Common "../types/common";

module {
  public func getAll(routes : List.List<Types.ActiveRoute>) : [Types.ActiveRoute] {
    routes.toArray();
  };

  // Compute 6 intermediate waypoints + start + end from origin to simulated destination.
  // Nudges around known edge case locations to simulate dynamic rerouting.
  public func computeWaypoints(
    originLat : Float,
    originLng : Float,
    destination : Text,
    edgeCases : [{ lat : Float; lng : Float }],
  ) : [Common.Waypoint] {
    let (destLat, destLng) = destinationCoord(destination);

    let steps : Nat = 6;
    let result = List.empty<Common.Waypoint>();

    result.add({ lat = originLat; lng = originLng });

    var i : Nat = 1;
    while (i <= steps) {
      let t : Float = intToFloat(i) / intToFloat(steps + 1);
      var wLat = originLat + t * (destLat - originLat);
      var wLng = originLng + t * (destLng - originLng);

      // Avoidance nudge if within 0.01 degrees of any edge case
      for (ec in edgeCases.values()) {
        let dLat = wLat - ec.lat;
        let dLng = wLng - ec.lng;
        let distSq = dLat * dLat + dLng * dLng;
        if (distSq < 0.0001) {
          wLat := wLat + 0.008;
          wLng := wLng + 0.008;
        };
      };

      result.add({ lat = wLat; lng = wLng });
      i += 1;
    };

    result.add({ lat = destLat; lng = destLng });
    result.toArray();
  };

  // Convert Nat to Float via Int
  func intToFloat(n : Nat) : Float {
    let i : Int = n;
    i.toFloat();
  };

  // Map destination name to a deterministic simulated coordinate near Chennai
  func destinationCoord(destination : Text) : (Float, Float) {
    let baseLat : Float = 13.08;
    let baseLng : Float = 80.27;
    let len : Nat = destination.size();
    let offset : Float = intToFloat(len % 20) * 0.005;
    (baseLat + offset, baseLng + offset * 0.7);
  };
};
