import { Component, OnInit } from '@angular/core';

import { NavController } from '@ionic/angular';
import { Router } from '@angular/router';

@Component({
  selector: 'app-back-to',
  templateUrl: './back-to.component.html',
  styleUrls: ['./back-to.component.scss']
})
export class BackToComponent implements OnInit {

  constructor( private router: Router,public navCtrl: NavController) { }

  ngOnInit() {
  }
  goToMenu() {
    console.log('goTo Menu');
    this.router.navigateByUrl('/tabs/(menu:menu)');// + this.storeId);
  }
  goBack() {
    console.log('goBack');
    // this.navCtrl.goBack();
  }
}
