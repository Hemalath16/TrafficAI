import Common "common";

module {
  public type ActiveRoute = {
    id : Text;
    vehicleId : Text;
    origin : Text;
    destination : Text;
    waypoints : [Common.Waypoint];
    estimatedTime : Int;
    status : Text;
  };
};
