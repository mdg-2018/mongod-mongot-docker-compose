// init-mongo.js
const rootUser = process.env.MONGO_INITDB_ROOT_USERNAME;
const rootPwd = process.env.MONGO_INITDB_ROOT_PASSWORD;
const searchUser = process.env.MONGO_INITDB_SEARCH_USERNAME;
const searchPwd = process.env.MONGO_INITDB_SEARCH_PASSWORD;
const rsHost = process.env.MONGO_RS_HOST || "localhost:27017";

// Initialize a single-node replica set
try {
  rs.status();
  print("Replica set already initialized.");
} catch (e) {
  if (e.codeName === "NotYetInitialized") {
    print("Initializing replica set...");
    rs.initiate({
      _id: "demo",
      members: [{ _id: 0, host: rsHost }]
    });
    while (!rs.isMaster().ismaster) {
      sleep(500);
    }
  } else if (e.codeName === "Unauthorized") {
    print("Auth already active—skipping initialization.");
    quit(0);
  } else {
    throw e;
  }
}

// Create an admin user with root privileges
const adminDb = db.getSiblingDB("admin");
try {
    print("Creating root admin user...");
    adminDb.createUser({
      user: rootUser,
      pwd: rootPwd,
      roles: [{ role: "root", db: "admin" }]
    });
    print("Root admin user created successfully.");
} catch (e) {
  print("Admin user creation failed.");
}

// Authenticate as the admin user
adminDb.auth(rootUser, rootPwd);

// Create a search-sync-source user with searchCoordinator privileges
// mongot will connect to the database as this user
try {
    print("Creating search-sync-source user...");
  adminDb.createUser({
      user: searchUser,
      pwd: searchPwd,
      roles: [{ role: "searchCoordinator", db: "admin" }]
    });
    print("Search-sync-source user created successfully.");
} catch (e) {
  if (e.codeName === "Unauthorized") {
    print("Search user creation failed")
  } else {
    throw e;
  }
}