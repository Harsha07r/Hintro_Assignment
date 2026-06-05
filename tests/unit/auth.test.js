require('../setup');

const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

describe('Auth — token signing', () => {
  const signToken = (userId) =>
    jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '1h' });

  it('signs a token containing the user id', () => {
    const token = signToken('abc123');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    expect(decoded.id).toBe('abc123');
  });

  it('throws on invalid secret', () => {
    const token = signToken('abc123');
    expect(() => jwt.verify(token, 'wrong-secret')).toThrow();
  });

  it('throws on expired token', async () => {
    const expired = jwt.sign({ id: 'x' }, process.env.JWT_SECRET, { expiresIn: '-1s' });
    expect(() => jwt.verify(expired, process.env.JWT_SECRET)).toThrow(/expired/i);
  });
});

describe('Auth — password hashing', () => {
  it('hashes a password and verifies it correctly', async () => {
    const plain = 'myPassword1';
    const hash = await bcrypt.hash(plain, 12);
    expect(await bcrypt.compare(plain, hash)).toBe(true);
  });

  it('rejects wrong password', async () => {
    const hash = await bcrypt.hash('correct', 12);
    expect(await bcrypt.compare('wrong', hash)).toBe(false);
  });
});
