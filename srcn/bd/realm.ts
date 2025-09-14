import Realm from "realm";

export const UserSchema = {
  name: "User",
  primaryKey: "id", // use id as the primary key now
  properties: {
    id: "int",
    name: "string",
    email: "string",
    phone: "string?",
  },
};

export const TransactionSchema = {
  name: "Transaction",
  primaryKey: "id",   // use int id instead of objectId
  properties: {
    id: "int",        // primary key (auto-increment)
    userId: "int",    // link to User.id
    userName: "string",
    type: "string",   // "lend" | "borrow" | "deposit"
    amount: "double",
    date: "date",
    description: "string?",
    category: "string?",
  },
};
let realmInstance: Realm | null = null;

export const getRealm = (): Realm => {
  if (realmInstance && !realmInstance.isClosed) {
    return realmInstance;
  }

  realmInstance = new Realm({
    schema: [UserSchema, TransactionSchema],
    schemaVersion: 1, // ⬅️ Always set schemaVersion
  });

  console.log("✅ Realm initialized");
  return realmInstance;
};
