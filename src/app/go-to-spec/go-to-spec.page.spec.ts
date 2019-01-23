import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { GoToSpecPage } from './go-to-spec.page';

describe('GoToSpecPage', () => {
  let component: GoToSpecPage;
  let fixture: ComponentFixture<GoToSpecPage>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ GoToSpecPage ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GoToSpecPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
