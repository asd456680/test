import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CustAddressPage } from './cust-address.page';

describe('CustAddressPage', () => {
  let component: CustAddressPage;
  let fixture: ComponentFixture<CustAddressPage>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CustAddressPage ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CustAddressPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
