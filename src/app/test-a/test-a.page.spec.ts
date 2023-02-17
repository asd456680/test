import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TestAPage } from './test-a.page';

describe('TestAPage', () => {
  let component: TestAPage;
  let fixture: ComponentFixture<TestAPage>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TestAPage ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TestAPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
