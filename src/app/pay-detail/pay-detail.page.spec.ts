import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PayDetailPage } from './pay-detail.page';

describe('PayDetailPage', () => {
  let component: PayDetailPage;
  let fixture: ComponentFixture<PayDetailPage>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PayDetailPage ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PayDetailPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
