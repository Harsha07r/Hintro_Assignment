require('../setup');

const { formatReminderMessage } = require('../../src/services/telegram.service');

describe('Telegram reminder message formatting', () => {
  const item = {
    task: 'Prepare release notes',
    assignee: 'Alice',
    dueDate: new Date('2026-06-01T00:00:00Z'),
    status: 'PENDING',
  };

  it('includes the task text', () => {
    expect(formatReminderMessage(item)).toContain('Prepare release notes');
  });

  it('includes the assignee', () => {
    expect(formatReminderMessage(item)).toContain('Alice');
  });

  it('includes the formatted due date', () => {
    expect(formatReminderMessage(item)).toContain('2026-06-01');
  });

  it('includes the status', () => {
    expect(formatReminderMessage(item)).toContain('PENDING');
  });

  it('includes the overdue reminder header', () => {
    expect(formatReminderMessage(item)).toContain('Overdue');
  });
});
