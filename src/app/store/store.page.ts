import { Component, OnInit, ViewChild } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { NavController } from '@ionic/angular';

import { AngularFireDatabase } from '@angular/fire/database';
import { AngularFireAuth } from 'angularfire2/auth';

import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { NavigationEnd } from '@angular/router';

import { AlertController } from '@ionic/angular';
import { ToastController } from '@ionic/angular';
import { ActionSheetController } from '@ionic/angular';

//=====================================
import { NgxQRCodeModule } from 'ngx-qrcode2';
import { NativeStorage } from '@ionic-native/native-storage/ngx';
import { Platform } from '@ionic/angular';

//=====================================

@Component({
  selector: 'app-store',
  templateUrl: './store.page.html',
  styleUrls: ['./store.page.scss'],
})
export class StorePage implements OnInit {


  userId;
  storeId;
  status;
  identity;
  pageEncrypt: Boolean;
  shopName="店名"

  constructor(public navCtrl: NavController,
    public alertController: AlertController, public toastController: ToastController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private router: Router, private route: ActivatedRoute,
    public actionSheetController: ActionSheetController, private navStorage: NativeStorage
    , public platform: Platform

  ) { }

  subscription;
  async ngOnInit() {
    console.log('ngOnInit');
    await this.onEnter();
    this.subscription = this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd && event.url === '/tabs/(store:store)') {
        this.onEnter();
      }
    });
  }

  async onEnter(): Promise<void> {
    console.log('onEnter');
    this.platform.ready().then(() => {
      this.navStorage.getItem('shopInfo').then(
        data => {
          console.log(data);
          this.storeId = data['storeId'];
          this.userId = data['nowUser'];
          this.status = data['status'];
          this.identity = data['identity'];
          //============================================
          //this.checkPageEncrypt();
          //============================================
        }, error => {
          console.log(error);
          this.storeId = 'store111';
          this.userId = 'store111';
          this.identity = 'store';
          ///**/this.router.navigateByUrl('/clientLogin'); console.log('goToLogin');
        });
    });
  }
  ionViewWillLeave() { console.log('ionViewWillLeave'); }
  ionViewDidLeave() { console.log('ionViewDidLeave'); }
  ngOnDestroy() { console.log('ngOnDestroy'); }

  ionViewDidEnter() { console.log('ionViewDidEnter'); }
  ionViewWillEnter() { console.log('ionViewWillEnter'); }

  checkPage(type) {
    this.showData(type);
  }

  showData(type) {
    console.log(type);
    this.router.navigateByUrl('/storeDetail/' + type);
  }

  logout() {
    if (this.identity == 'store') {
      this.router.navigateByUrl('/login');    
      this.navStorage.remove('shopInfo');
    } else {
      this.navStorage.remove('nowUser');
      this.router.navigateByUrl('/clientLogin');
    }
    //this.afAuth.auth.signOut();
  }
  goToMenu() {
    this.router.navigateByUrl('/tabs/(menu:menu)');
  }
  goToOrder() {
    this.router.navigateByUrl('/tabs/(orderList:orderList)');
  }
  goToAddBank() {
    this.router.navigateByUrl('/addBank/income/store');
  }
  goToAddressList() {
    //this.afDB.list(this.userId + '/setting').set('custUpperLayer', 'storePage');
    this.router.navigateByUrl('/addressList');
  }
  goToPrinterDetail() {
    this.router.navigateByUrl('/printerDetail');
  }
  goToClientLogin() {
    this.router.navigateByUrl('/clientLogin');
  }
  goToShowMenu() {
    this.router.navigateByUrl('/showMenu/' + this.storeId);
  }
  goToOrderDelivery() {
    this.router.navigateByUrl('/orderDelivery');
  }

  async presentToast(message) {
    const toast = await this.toastController.create({
      position: 'middle',
      message: message,
      duration: 1500,
      cssClass: 'toastBlack'
    });
    toast.present();
  }
}/*checkPageEncrypt() {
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
    if (this.userId==this.storeId) {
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
  }*/

