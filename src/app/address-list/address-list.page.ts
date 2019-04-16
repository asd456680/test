import { Component, OnInit } from '@angular/core';
import { AlertController } from '@ionic/angular';
import { Observable } from 'rxjs/Observable';

import { NavController } from '@ionic/angular';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

import { AngularFireDatabase } from '@angular/fire/database';
import { AngularFireAuth } from 'angularfire2/auth';
import { PickerController } from '@ionic/angular';




@Component({
  selector: 'app-address-list',
  templateUrl: './address-list.page.html',
  styleUrls: ['./address-list.page.scss'],
})



export class AddressListPage implements OnInit {


  constructor(public navCtrl: NavController, public alertController: AlertController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private route: ActivatedRoute, private router: Router,
    public pickerCtrl: PickerController) {

  }

  ngOnInit() {
  }

  async custAddress() {
    const alert = await this.alertController.create({
      header: '取餐資料',
      inputs: [
        {
          name: '電話',
          type: 'text',
          placeholder: '0909-000-000'
        },
        {
          name: '姓名',
          type: 'text',
          placeholder: '王大明'
        },
        {
          name: '地址',
          type: 'text',
          placeholder: '台北市信義區ＯＯＯ路'
        },
      ],
      buttons: [
        {
          text: '取消',
          role: 'cancel',
          cssClass: 'secondary',
          handler: () => {
            console.log('Confirm Cancel');
          }
        }, {
          text: '確定',
          handler: data => {

          }
        }
      ]
    });
    await alert.present();
  }

}
