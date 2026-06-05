import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkShiftPage } from './work-shift.page';

describe('WorkShiftPage', () => {
  let component: WorkShiftPage;
  let fixture: ComponentFixture<WorkShiftPage>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ WorkShiftPage ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WorkShiftPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
