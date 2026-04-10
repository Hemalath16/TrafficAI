module {
  public type Result<T> = { #ok : T; #err : Text };
  public type Waypoint = { lat : Float; lng : Float };
};
