import {paginate, paginationRange} from './pagination';

describe('client pagination', () => {
  it('returns only the selected page', () => {
    expect(paginate([1, 2, 3, 4, 5], 2, 2)).toEqual([3, 4]);
  });

  it('clamps invalid pages', () => {
    expect(paginationRange(3, 10, 4)).toEqual({page: 3, start: 9, end: 10});
  });

  it('represents an empty list', () => {
    expect(paginationRange(1, 0, 5)).toEqual({page: 1, start: 0, end: 0});
  });
});
