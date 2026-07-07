// Simple in-memory store for a stateless application.
// In a production environment with high traffic, you might want to use Redis,
// or at least add a cleanup interval to remove old entries and free memory.

const store = new Map();

module.exports = store;
