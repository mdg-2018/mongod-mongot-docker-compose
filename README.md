# MongoDB with Search

A Docker Compose example running a single-node MongoDB replica set with MongoDB Search.

## How it works

- `mongod` stores your documents in the local `db/` directory.
- `mongod-init` initializes the replica set and creates the admin and Search sync users.
- `mongot` connects to `mongod`, builds Search indexes, and handles Search queries.
- `mongo-keyfile-password-init` prepares the replica-set keyfile and Search password.

The replica set is required for Search. MongoDB talks to `mongot` over the Compose network.

**For local development only:** the example uses hard-coded passwords, disables TLS, and publishes MongoDB on port 27017. Do not expose it to untrusted networks or use it in production.

## Start and connect

Install Docker and Docker Compose, then run from this directory:

```sh
docker compose up -d
docker compose ps -a
```

The two initialization services should exit successfully. If startup fails, check:

```sh
docker compose logs mongod-init mongod mongot
```

Connect using the shell in the MongoDB container:

```sh
# Assuming you have mongosh installed on your host machine
mongosh "mongodb://admin:password@localhost:27017/?authSource=admin&directConnection=true"
```

For a host application, use the same connection string. `directConnection=true` avoids requiring the host to resolve the Docker-only replica-set hostname.

## Try a Search query

In `mongosh`, insert a document and create a Search index on its `title` field:

```javascript
use test
db.books.insertOne({ title: "MongoDB Search basics" })
db.books.createSearchIndex("books-search", {
  mappings: {
    dynamic: true,
    fields: { title: { type: "string" } }
  }
})
```

Index creation is asynchronous. Check `db.books.getSearchIndexes()` until the index is queryable, then run:

```javascript
db.books.aggregate([
  {
    $search: {
      index: "books-search",
      text: { path: "title", query: "MongoDB" }
    }
  }
])
```

## Stop

```sh
docker compose down
```

MongoDB documents remain in `db/`. The `mongot` data directory is not mounted, so its local index data does not persist when the container is removed.

On a later startup, `mongod-init` may fail if the Search sync user already exists; check its logs if `mongot` does not start.
