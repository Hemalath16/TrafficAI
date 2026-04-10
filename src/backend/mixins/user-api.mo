import List "mo:core/List";
import UserTypes "../types/user";
import Common "../types/common";
import UserLib "../lib/user";

mixin (users : List.List<UserTypes.User>) {
  public func registerUser(
    email : Text,
    passwordHash : Text,
    role : Text,
    idProofUrl : Text,
  ) : async Common.Result<Text> {
    UserLib.register(users, email, passwordHash, role, idProofUrl);
  };

  public query func loginUser(email : Text, passwordHash : Text) : async ?UserTypes.User {
    UserLib.login(users, email, passwordHash);
  };
};
