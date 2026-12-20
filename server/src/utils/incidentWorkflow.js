// Allowed incident status transitions. Keeping this as plain data makes it easy to test.
const TRANSITIONS = {
  open: ['investigating', 'resolved'],
  investigating: ['open', 'resolved'],
  resolved: ['investigating'], // reopen
};

const STATUSES = Object.keys(TRANSITIONS);

function canTransition(from, to) {
  return Boolean(TRANSITIONS[from] && TRANSITIONS[from].includes(to));
}

module.exports = { TRANSITIONS, STATUSES, canTransition };
