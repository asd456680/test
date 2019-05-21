import { Component, OnInit } from '@angular/core';
import { AngularFireAuth } from 'angularfire2/auth';
import { AngularFireDatabase } from '@angular/fire/database';


@Component({
  selector: 'app-person',
  templateUrl: './person.page.html',
  styleUrls: ['./person.page.scss'],
})
export class PersonPage implements OnInit {

  constructor(
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth
  ) { }

  ngOnInit() {
  }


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
