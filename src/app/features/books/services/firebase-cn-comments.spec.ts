import { TestBed } from '@angular/core/testing';

import { FirebaseCnComments } from './firebase-cn-comments';

describe('FirebaseCnComments', () => {
  let service: FirebaseCnComments;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(FirebaseCnComments);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
