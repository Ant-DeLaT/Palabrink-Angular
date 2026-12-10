import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VerifyCreateWithIsbn } from './verify-create-with-isbn';

describe('VerifyCreateWithIsbn', () => {
  let component: VerifyCreateWithIsbn;
  let fixture: ComponentFixture<VerifyCreateWithIsbn>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VerifyCreateWithIsbn],
    }).compileComponents();

    fixture = TestBed.createComponent(VerifyCreateWithIsbn);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
