import { Component, OnInit } from '@angular/core';
import { NgxQRCodeModule } from 'ngx-qrcode2';


@Component({
  selector: 'app-account',
  templateUrl: './account.page.html',
  styleUrls: ['./account.page.scss'],
})
export class AccountPage implements OnInit {

  title = 'app';
  elementType = 'url';
  value = '桌號1';

  constructor() { }

  ngOnInit() {

  }

}

