module {
  public type EmergencyRequest = {
    id : Text;
    vehicleType : Text;
    vehicleId : Text;
    originLat : Float;
    originLng : Float;
    destination : Text;
    timestamp : Int;
    status : Text;
    routeId : ?Text;
  };
};
