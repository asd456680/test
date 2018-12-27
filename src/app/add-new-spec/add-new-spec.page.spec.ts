import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddNewSpecPage } from './add-new-spec.page';

describe('AddNewSpecPage', () => {
  let component: AddNewSpecPage;
  let fixture: ComponentFixture<AddNewSpecPage>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AddNewSpecPage ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddNewSpecPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
