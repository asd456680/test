import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { NavController } from '@ionic/angular';

import { AngularFireDatabase } from '@angular/fire/database';
import { AngularFireAuth } from 'angularfire2/auth';

import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

import { AlertController } from '@ionic/angular';
import { ToastController } from '@ionic/angular';
import { ActionSheetController } from '@ionic/angular';

//=====================================
import { NgxQRCodeModule } from 'ngx-qrcode2';

//=====================================


@Component({
  selector: 'app-store',
  templateUrl: './store.page.html',
  styleUrls: ['./store.page.scss'],
})
export class StorePage implements OnInit {

  title = 'app';
  elementType = 'url';
  value = '桌號1';

  constructor(public navCtrl: NavController,
    public alertController: AlertController, public toastController: ToastController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private router: Router, private route: ActivatedRoute,
    public actionSheetController: ActionSheetController
  ) { }

  ngOnInit() {

  }


  showData(type) {
    console.log(type);

    this.router.navigateByUrl('/storeDetail/'+type);

  }



  goToMenu() {
    this.router.navigateByUrl('/tabs/(menu:menu)');
  }
  goToOrder() {
    this.router.navigateByUrl('/tabs/(orderList:orderList)');
  }

}

