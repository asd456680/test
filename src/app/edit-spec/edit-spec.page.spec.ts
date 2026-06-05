import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EditSpecPage } from './edit-spec.page';

describe('EditSpecPage', () => {
  let component: EditSpecPage;
  let fixture: ComponentFixture<EditSpecPage>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EditSpecPage ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditSpecPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
