import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { UbersuccPage } from './ubersucc.page';

describe('UbersuccPage', () => {
  let component: UbersuccPage;
  let fixture: ComponentFixture<UbersuccPage>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ UbersuccPage ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(UbersuccPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
