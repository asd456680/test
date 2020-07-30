import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { NavController } from '@ionic/angular';

import { AngularFireAuth } from 'angularfire2/auth';
import { AngularFireDatabase } from '@angular/fire/database';

import { ToastController } from '@ionic/angular';
import { AlertController } from '@ionic/angular';

import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

import { ActionSheetController } from '@ionic/angular';

import * as moment from 'moment';


@Component({
  selector: 'app-add-new-class',
  templateUrl: './add-new-class.page.html',
  styleUrls: ['./add-new-class.page.scss'],
})
export class AddNewClassPage implements OnInit {
  userId;
  storeId;

  orderList;
  status = '新訂單';

  constructor(public navCtrl: NavController,
    public alertController: AlertController, public toastController: ToastController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private router: Router, private route: ActivatedRoute,
    public actionSheetController: ActionSheetController
  ) { }



  ngOnInit() {
    this.afAuth.authState.subscribe((data) => {
      if (!data) { this.router.navigateByUrl('/login'); console.log('goToLogin'); } else {
        var addressNumber = data['email'].indexOf('@');
        this.userId = data['email'].substring(0, addressNumber);
        this.storeId = this.userId;
        var DBorderList = this.userId + '/orderList';
      }
    });
    console.log('ngOnInit');
  }



  showStatus(status) {
    console.log(status);
    this.status = status;

 var item; var fee = 0;
    this.afDB.database.ref(this.userId + '/setting/fee').once('value', function (snapshot) {
      item = snapshot.val(); //console.log('fee', item);
      if (item) {
        Object.keys(item).forEach(feeName => {
          console.log(feeName, item[feeName]);
          if (item[feeName]) { fee += item[feeName]; }
        });
      } else { }
    }).then(e => {
      console.log(fee);
    });


    // this.ngOnInit();
  }



  async presentToast(message, position) {
    if (position) { } else { position = 'bottom'; }
    const toast = await this.toastController.create({
      position: position,  //default:"bottom" | "middle" | "top"
      message: message,
      duration: 1500
    });
    toast.present();
  }

  goBack() {
    this.navCtrl.goBack();
  }

}
