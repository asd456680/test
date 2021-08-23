import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TestCPage } from './test-c.page';

describe('TestCPage', () => {
  let component: TestCPage;
  let fixture: ComponentFixture<TestCPage>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TestCPage ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TestCPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
