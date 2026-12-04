import { buildExliquidRequest, fromBase64 } from './exliquid-query';

describe('buildExliquidRequest', () => {
  it('sends only the parameters', () => {
    const request = JSON.parse(
      fromBase64(
        buildExliquidRequest({
          until: new Date(2026, 10, 5),
          availableOnly: true,
        })
      )
    );
    expect(request).toEqual({
      lang: 'exliquid',
      until: '2026-11-05',
      availableOnly: true,
    });
  });
});
