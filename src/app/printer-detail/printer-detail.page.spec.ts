import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PrinterDetailPage } from './printer-detail.page';

describe('PrinterDetailPage', () => {
  let component: PrinterDetailPage;
  let fixture: ComponentFixture<PrinterDetailPage>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PrinterDetailPage ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PrinterDetailPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
