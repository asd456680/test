import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { GemiPage } from './gemi.page';

describe('GemiPage', () => {
  let component: GemiPage;
  let fixture: ComponentFixture<GemiPage>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ GemiPage ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GemiPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
