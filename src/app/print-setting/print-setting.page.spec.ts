import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PrintSettingPage } from './print-setting.page';

describe('PrintSettingPage', () => {
  let component: PrintSettingPage;
  let fixture: ComponentFixture<PrintSettingPage>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PrintSettingPage ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PrintSettingPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
