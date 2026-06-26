// VULNERABILITY: Secondary DB syncs over unencrypted channel.
rs.initiate({
  _id: "rs0",
  members: [
    { _id: 0, host: "mongodb-primary:27017", ssl: false },
    { _id: 1, host: "mongodb-secondary:27017", ssl: false }
  ]
});