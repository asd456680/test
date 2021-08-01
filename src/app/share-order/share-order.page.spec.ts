import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ShareOrderPage } from './share-order.page';

describe('ShareOrderPage', () => {
  let component: ShareOrderPage;
  let fixture: ComponentFixture<ShareOrderPage>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ShareOrderPage ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ShareOrderPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
