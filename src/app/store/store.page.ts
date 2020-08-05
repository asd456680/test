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


  userId;
  storeId;
  pageEncrypt: Boolean;


  constructor(public navCtrl: NavController,
    public alertController: AlertController, public toastController: ToastController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private router: Router, private route: ActivatedRoute,
    public actionSheetController: ActionSheetController
  ) { }


  ngOnInit() {
    this.afAuth.authState.subscribe((data) => {
      if (!data) { this.router.navigateByUrl('/login'); console.log('goToLogin'); }
      var addressNumber = data['email'].indexOf('@');
      this.userId = data['email'].substring(0, addressNumber); this.storeId = this.userId;
    });
    console.log('ngOnInit');
  }
  ionViewWillLeave() { console.log('ionViewWillLeave'); }
  ionViewDidLeave() { console.log('ionViewDidLeave'); }
  ngOnDestroy() { console.log('ngOnDestroy'); }

  ionViewDidEnter() { console.log('ionViewDidEnter'); }
  ionViewWillEnter() {
    console.log('ionViewWillEnter');
    this.checkPageEncrypt();
  }
  checkPageEncrypt() {
    console.log('checkPageEncrypt');
    var encrypt;
    this.afDB.database.ref(this.userId + '/setting/encrypt/storePage')
      .once('value', function (snapshot) {
        encrypt = snapshot.val(); console.log('encrypt', encrypt);
      }).then(e => {
        if (encrypt) {
          this.pageEncrypt = true;
        } else {
          this.pageEncrypt = false;
        }
      });
  }
  async checkPage(type) {
    if (this.pageEncrypt) {
      const alert = await this.alertController.create({
        header: '此頁面已加密，請輸入密碼',
        inputs: [{ name: 'pagePsw', type: 'password' }],
        buttons: [
          {
            text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => {
              this.presentToast('密碼錯誤');
              this.ngOnInit();
              console.log('取消');
            }
          }, {
            text: '確定', handler: data => {
              var pass;
              this.afDB.database.ref(this.userId + '/setting/encrypt/pagePassW').once('value', function (snapshot) {
                pass = snapshot.val(); console.log(pass);
              }).then(e => {
                if (data.pagePsw == pass) {
                  this.showData(type);
                } else {
                  this.presentToast('密碼錯誤');
                  //this.router.navigateByUrl('/tabs/(store:store)');
                  this.ngOnInit();
                }
              });
            }
          }
        ]
      });
      await alert.present();
    } else {
      this.showData(type);
    }
  }

  showData(type) {
    console.log(type);
    this.router.navigateByUrl('/storeDetail/' + type);
  }
  
  async clearMenu() {
    const alert = await this.alertController.create({
      header: '確認清空菜單？ 確認商家是否下限？ 清空前必須先關閉線上接單的功能 菜單為0禁止開啟線上接單',
      buttons: [
        { text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { } },
        {
          text: '確定', handler: data => {

          }
        }
      ]
    });
    await alert.present();
  }
  logout() {
    this.afAuth.auth.signOut();
  }
  goToMenu() {
    this.router.navigateByUrl('/tabs/(menu:menu)');
  }
  goToOrder() {
    this.router.navigateByUrl('/tabs/(orderList:orderList)');
  }

  async presentToast(message) {
    const toast = await this.toastController.create({
      position: 'middle',  //default:"bottom" | "middle" | "top"
      message: message,
      duration: 2000,
      //  color:'danger'
    });
    toast.present();
  }
}

