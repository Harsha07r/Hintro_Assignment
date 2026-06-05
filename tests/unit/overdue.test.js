require('../setup');

// Pure logic test: overdue detection rule
// status != COMPLETED && dueDate < now
const isOverdue = (item, now = new Date()) =>
  item.status !== 'COMPLETED' && new Date(item.dueDate) < now;

describe('Overdue detection logic', () => {
  const past = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const future = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

  it('flags PENDING item with past due date as overdue', () => {
    expect(isOverdue({ status: 'PENDING', dueDate: past })).toBe(true);
  });

  it('flags IN_PROGRESS item with past due date as overdue', () => {
    expect(isOverdue({ status: 'IN_PROGRESS', dueDate: past })).toBe(true);
  });

  it('does not flag COMPLETED item as overdue even with past due date', () => {
    expect(isOverdue({ status: 'COMPLETED', dueDate: past })).toBe(false);
  });

  it('does not flag PENDING item with future due date as overdue', () => {
    expect(isOverdue({ status: 'PENDING', dueDate: future })).toBe(false);
  });

  it('does not flag IN_PROGRESS item with future due date as overdue', () => {
    expect(isOverdue({ status: 'IN_PROGRESS', dueDate: future })).toBe(false);
  });
});
