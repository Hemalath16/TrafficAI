import List "mo:core/List";
import EdgeTypes "../types/edgecase";
import Common "../types/common";
import EdgeLib "../lib/edgecase";

mixin (edgeCases : List.List<EdgeTypes.EdgeCase>) {
  public query func getEdgeCases() : async [EdgeTypes.EdgeCase] {
    EdgeLib.getAll(edgeCases);
  };

  public func addEdgeCase(
    edgeType : Text,
    location : Text,
    description : Text,
    lat : Float,
    lng : Float,
  ) : async Text {
    EdgeLib.add(edgeCases, edgeType, location, description, lat, lng);
  };

  public func removeEdgeCase(id : Text) : async Common.Result<Text> {
    EdgeLib.remove(edgeCases, id);
  };
};
