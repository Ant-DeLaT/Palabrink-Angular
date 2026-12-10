import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateEditBook } from './create-edit-book';

describe('CreateEditBook', () => {
  let component: CreateEditBook;
  let fixture: ComponentFixture<CreateEditBook>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateEditBook],
    }).compileComponents();

    fixture = TestBed.createComponent(CreateEditBook);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
