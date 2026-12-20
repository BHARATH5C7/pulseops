const { severityCounts, msToMinutes, changeFailureRate } = require('../../src/utils/metrics');

describe('severityCounts', () => {
  it('fills missing severities with zero', () => {
    expect(severityCounts([{ _id: 'SEV1', count: 2 }])).toEqual({ SEV1: 2, SEV2: 0, SEV3: 0 });
  });
  it('handles empty input', () => {
    expect(severityCounts()).toEqual({ SEV1: 0, SEV2: 0, SEV3: 0 });
  });
  it('ignores unknown severities', () => {
    expect(severityCounts([{ _id: 'SEV9', count: 5 }])).toEqual({ SEV1: 0, SEV2: 0, SEV3: 0 });
  });
});

describe('msToMinutes', () => {
  it('converts and rounds to one decimal', () => {
    expect(msToMinutes(90 * 60000)).toBe(90);
    expect(msToMinutes(100000)).toBe(1.7);
  });
  it('returns null when there is no data', () => {
    expect(msToMinutes(null)).toBeNull();
    expect(msToMinutes(undefined)).toBeNull();
  });
});

describe('changeFailureRate', () => {
  it('counts failed and rolled_back deployments', () => {
    const rows = [
      { _id: 'success', count: 6 },
      { _id: 'failed', count: 3 },
      { _id: 'rolled_back', count: 1 },
    ];
    expect(changeFailureRate(rows)).toBe(40);
  });
  it('is 0 when there are no deployments', () => {
    expect(changeFailureRate([])).toBe(0);
  });
});
