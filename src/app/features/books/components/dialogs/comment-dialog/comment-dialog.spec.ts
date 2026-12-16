import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommentDialog } from './comment-dialog';

describe('CommentDialog', () => {
  let component: CommentDialog;
  let fixture: ComponentFixture<CommentDialog>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommentDialog],
    }).compileComponents();

    fixture = TestBed.createComponent(CommentDialog);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
