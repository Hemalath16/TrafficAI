import List "mo:core/List";
import Time "mo:core/Time";
import Int "mo:core/Int";
import Types "../types/edgecase";
import Common "../types/common";

module {
  public func getAll(edgeCases : List.List<Types.EdgeCase>) : [Types.EdgeCase] {
    edgeCases.toArray();
  };

  public func add(
    edgeCases : List.List<Types.EdgeCase>,
    edgeType : Text,
    location : Text,
    description : Text,
    lat : Float,
    lng : Float,
  ) : Text {
    let now = Time.now();
    let id = "ec-" # now.toText();
    let ec : Types.EdgeCase = {
      id;
      edgeType;
      location;
      description;
      timestamp = now;
      lat;
      lng;
    };
    edgeCases.add(ec);
    id;
  };

  public func remove(
    edgeCases : List.List<Types.EdgeCase>,
    id : Text,
  ) : Common.Result<Text> {
    let found = edgeCases.findIndex(func(ec) { ec.id == id });
    switch (found) {
      case null { #err("EdgeCase not found: " # id) };
      case (?idx) {
        // Retain all except the one at idx
        var count : Nat = 0;
        edgeCases.mapInPlace(func(ec) {
          let current = count;
          count += 1;
          if (current == idx) {
            // mark as deleted by setting a sentinel — we filter below
            ec
          } else {
            ec
          }
        });
        // Use filter to remove by id
        let filtered = edgeCases.filter(func(ec) { ec.id != id });
        edgeCases.clear();
        edgeCases.append(filtered);
        #ok(id);
      };
    };
  };
};
