require('../setup');

const { sendSuccess, sendError } = require('../../src/utils/response');

const mockRes = (traceId = 'test-trace') => {
  const res = {};
  res.locals = { traceId };
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe('Response helpers', () => {
  describe('sendSuccess', () => {
    it('sets status 200 and success:true by default', () => {
      const res = mockRes();
      sendSuccess(res, { id: 1 });
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ success: true, data: { id: 1 }, traceId: 'test-trace' }),
      );
    });

    it('uses provided status code', () => {
      const res = mockRes();
      sendSuccess(res, {}, 201);
      expect(res.status).toHaveBeenCalledWith(201);
    });
  });

  describe('sendError', () => {
    it('sets success:false with code and message', () => {
      const res = mockRes();
      sendError(res, 'NOT_FOUND', 'Meeting not found', 404);
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: { code: 'NOT_FOUND', message: 'Meeting not found' },
        }),
      );
    });
  });
});
