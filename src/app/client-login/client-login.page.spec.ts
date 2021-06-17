import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ClientLoginPage } from './client-login.page';

describe('ClientLoginPage', () => {
  let component: ClientLoginPage;
  let fixture: ComponentFixture<ClientLoginPage>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ClientLoginPage ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ClientLoginPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
