import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SetNetworkPage } from './set-network.page';

describe('SetNetworkPage', () => {
  let component: SetNetworkPage;
  let fixture: ComponentFixture<SetNetworkPage>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SetNetworkPage ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SetNetworkPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
