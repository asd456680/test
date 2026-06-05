import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CheckOutStorePage } from './check-out-store.page';

describe('CheckOutStorePage', () => {
  let component: CheckOutStorePage;
  let fixture: ComponentFixture<CheckOutStorePage>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CheckOutStorePage ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CheckOutStorePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
