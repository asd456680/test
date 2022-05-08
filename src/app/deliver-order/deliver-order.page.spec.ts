import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DeliverOrderPage } from './deliver-order.page';

describe('DeliverOrderPage', () => {
  let component: DeliverOrderPage;
  let fixture: ComponentFixture<DeliverOrderPage>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DeliverOrderPage ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DeliverOrderPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
