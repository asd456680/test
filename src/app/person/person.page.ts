import { Component, OnInit } from '@angular/core';
import { AngularFireAuth } from 'angularfire2/auth';
import { AngularFireDatabase } from '@angular/fire/database';

import { NgxQRCodeModule } from 'ngx-qrcode2';


@Component({
  selector: 'app-person',
  templateUrl: './person.page.html',
  styleUrls: ['./person.page.scss'],
})
export class PersonPage implements OnInit {
  
  
  title = 'app';
  elementType = 'url';
  value = '桌號1';


  constructor(
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth
  ) { }

  ngOnInit() {
    console.log('ngOnInit');
  }
  ionViewWillEnter() { console.log('ionViewWillEnter'); }
  ionViewDidEnter() { console.log('ionViewDidEnter'); }

  ionViewWillLeave() { console.log('ionViewWillLeave'); }
  ionViewDidLeave() { console.log('ionViewDidLeave'); }
  ngOnDestroy() { console.log('ngOnDestroy'); }


  tap() {
    console.log('tap');

  }

  press() {
    console.log('press');

  }

  pan() {
    console.log('pan');

  }

  swipe() {
    console.log('swipe');

  }

  rotate() {
    console.log('rotate');

  }

  pinch() {
    console.log('pinch');

  }

  logout() {
    this.afAuth.auth.signOut();
  }


}
