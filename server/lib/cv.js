const TEXT_FIELDS = [
  "firstName",
  "lastName",
  "email",
  "mobileNo",
  "portfolio",
  "careerObjective",
  "address",
  "image",
];
const LIST_FIELDS = ["education", "skills", "experience", "projects"];

// A shared link can end up anywhere, so phone number and address stay private.
const PRIVATE_FIELDS = ["mobileNo", "address"];

const isEntry = (item) =>
  item !== null && typeof item === "object" && !Array.isArray(item);

// Keeps only the fields a user may edit. Returns { changes } or { error }.
function readChanges(body = {}) {
  const changes = {};
  for (const field of TEXT_FIELDS) {
    if (body[field] == null) continue;
    if (typeof body[field] !== "string") return { error: `${field} must be text` };
    changes[field] = body[field];
  }
  for (const field of LIST_FIELDS) {
    if (body[field] == null) continue;
    if (!Array.isArray(body[field]) || !body[field].every(isEntry)) {
      return { error: `${field} must be a list of entries` };
    }
    changes[field] = body[field];
  }
  return { changes };
}

// What the owner gets back: everything except the password hash.
function toOwner({ password, __v, ...user }) {
  return user;
}

function toPublic(user) {
  const fields = [...TEXT_FIELDS, ...LIST_FIELDS].filter(
    (field) => !PRIVATE_FIELDS.includes(field)
  );
  return {
    template: user.shareTemplate,
    cv: Object.fromEntries(fields.map((field) => [field, user[field]])),
  };
}

module.exports = { readChanges, toOwner, toPublic };
