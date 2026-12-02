// ============================================================================
// 07 - DEMO USERS DATA
// ============================================================================
// This is local data so the routing lesson works without a network request.
// The naming is deliberate:
//
//   users = the array (plural, a collection)
//   user  = one object from that array (singular)
//
// In a real app this would come from an API. The Github page shows the
// loader-based way to fetch remote data.
// ============================================================================

export const users = [
  { id: 1, name: "Ada Lovelace", email: "ada@example.com", role: "Engineer" },
  { id: 2, name: "Grace Hopper", email: "grace@example.com", role: "Admiral" },
  { id: 3, name: "Alan Turing", email: "alan@example.com", role: "Researcher" },
  { id: 4, name: "Margaret Hamilton", email: "margaret@example.com", role: "Engineer" },
];
