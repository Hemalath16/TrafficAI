import List "mo:core/List";
import Time "mo:core/Time";
import Int "mo:core/Int";
import Types "../types/user";
import Common "../types/common";

module {
  public func register(
    users : List.List<Types.User>,
    email : Text,
    passwordHash : Text,
    role : Text,
    idProofUrl : Text,
  ) : Common.Result<Text> {
    // Check email uniqueness
    let existing = users.find(func(u) { u.email == email });
    switch (existing) {
      case (?_) { #err("Email already registered: " # email) };
      case null {
        let now = Time.now();
        let id = "user-" # now.toText();
        let user : Types.User = {
          id;
          email;
          passwordHash;
          role;
          idProofUrl;
        };
        users.add(user);
        #ok(id);
      };
    };
  };

  public func login(
    users : List.List<Types.User>,
    email : Text,
    passwordHash : Text,
  ) : ?Types.User {
    users.find(func(u) { u.email == email and u.passwordHash == passwordHash });
  };
};
