import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { NavController } from '@ionic/angular';

// import { AngularFireAuth } from 'angularfire2/auth';
// import { AngularFireDatabase } from '@angular/fire/database';

import { ToastController } from '@ionic/angular';
import { AlertController } from '@ionic/angular';
import { LoadingController } from '@ionic/angular';

import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

import { ActionSheetController } from '@ionic/angular';
import * as moment from 'moment';
import { NativeStorage } from '@ionic-native/native-storage/ngx';
import { HTTP } from '@ionic-native/http/ngx';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { InAppBrowser } from '@ionic-native/in-app-browser/ngx';

import { Platform } from '@ionic/angular';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPage implements OnInit {

  constructor(public navCtrl: NavController,
    public toastController: ToastController, public alertController: AlertController,
    // private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private route: ActivatedRoute, private router: Router,
    public actionSheetController: ActionSheetController, private navStorage: NativeStorage,
    private http: HTTP, private httpClient: HttpClient, public loading: LoadingController
    ,private platform: Platform, private iab: InAppBrowser) { }

  shopPhone;
  storeId;
  userId;
  userPwd;

  verifyEmail = true;

  respond_http = '';
  respond_http_error = '';

  url = 'http://www.freeshops.co:3000';

  pageType = 'showAccount';

  ngOnInit() {
  }
  ionViewWillEnter() {
    this.navStorage.getItem('shopInfo').then(data => {

      //alert('login' + JSON.stringify(data));
      //this.router.navigateByUrl('/tabs/(menu:menu)');
    });
  }


  check_shopInfo() {
    this.platform.ready().then(() => {
      if (this.shopPhone) {
      if (this.shopPhone.substring(0, 2) == '09') {
        if (this.shopPhone.length == 10) {
          this.DB_login();
        } else {
          this.presentToast('請輸入正確的手機格式');
        }
      } else {
        if (this.shopPhone.substring(0, 1) == '0') {
          if (this.shopPhone.length >= 9 && this.shopPhone.length <= 10) {
            this.DB_login();
          } else {
            this.presentToast('請輸入正確的電話格式，字數不正確');
          }
        } else {
          this.presentToast('須為0開頭。市話請加上區碼');
        }
      }
    } else {
      this.verifyEmail = false;
      this.presentToast('請輸入帳號');
    }
  });
  }
  DB_login() {
    var path = this.url + '/shopInfo/sp/' + this.shopPhone;
    this.fetchURL('get', path, {})
      .then(res => {
        if (res[0]['count(*)'] == 1 || res[13] == 1) {
          this.login();
        } else {
          this.goToRegister();
        }
      }).catch(e => { console.log('httpClient_error', e); });
  }
  error
  checkIdentity(userDB) {
    if (typeof (userDB) == 'string') {
      var temp = userDB;
      this.storeId = temp.substring(13, temp.length - 3);
    } else {
      this.storeId = userDB[0]['storeId'];
    }
  this.loading.create({ message: '正在確認身份...', }).then((respond) => {
      respond.present();
      this.fetchURL('get', this.url + '/checkId/' + this.storeId, {})
        .then(owerId => {//alert('已註冊' + JSON.stringify(owerId));
          //console.log(owerId, typeof (owerId));
          if (owerId[0]['identity'] == 'store') {//console.log('store');
            this.navStorage.setItem('shopInfo', {
              lastPage: 'login',
              status: 'logged_in',
              nowUser: this.storeId,
              shopPhone: this.shopPhone,
              identity: 'store',
              storeId: this.storeId
            }).then(() => {
              respond.dismiss();
              this.router.navigateByUrl('/tabs/(orderList:orderList)');
            }).catch(e => {
              respond.dismiss();
              this.error = e;
              this.presentToast('無法確認登入，請重新再試');
            });
          } else {
            respond.dismiss();
            //console.log('client');
            this.navStorage.setItem('nowUser', {
              lastPage: 'login',
              status: 'logged_in',
              nowUser: this.storeId,
              identity: 'client'
            });
            this.presentToast('請從網頁客戶端登入');
            this.router.navigateByUrl('/clientLogin');
          }
        }).catch(e => {
        });
    });
  }

  login() {
    // this.loading.create().then((response) => {
    //   response.present();
    if (this.shopPhone) {
      if ((this.shopPhone.substring(0, 1)) == '0' && this.shopPhone.length >= 9 && this.shopPhone.length <= 10) {
        //if ((this.shopPhone.substring(0, 2)) == '09' && this.shopPhone.length == 10) {
        if (this.userPwd) {
          var path = this.url + '/shopInfo/logins';
          var body: Object = {
            'shopPhone': this.shopPhone,
            'password': this.userPwd
          };
          this.fetchURL('post', path, body)
            .then(res => {//console.log(res);
              // this.loading.dismiss().then(res => { /*console.log(res);*/ }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
              if (Object.values(res).length != 0) {
                this.checkIdentity(res);
              } else {
                this.presentToast('密碼錯誤');
                this.userPwd = '';
              }
            }).catch(e => {
              // this.loading.dismiss().then(res => { this.presentToast('網路不穩請重新嘗試'); }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
              console.log('httpClient_error', e);
            });

          /*this.afAuth.auth.signInWithEmailAndPassword(userEmail, this.userPwd)
           .then(() => {
             this.checkIdentity();
           })
           .catch(function (error) {
             console.log(error);
             that.verifyEmail = false;
             var errorCode = error.code;
             var errorMessage = error.message;
             if (errorCode === 'auth/wrong-password') {
               that.presentToast('密碼錯誤');
               that.verifyEmail = true;
             } else if (errorCode == 'auth/invalid-email') {
               that.presentToast('信箱格式錯誤');
             } else if (errorCode == 'auth/argument-error') {
               that.presentToast('信箱格式錯誤');
             } else if (errorCode == 'auth/user-disabled') {
               that.presentToast('用戶狀態被禁用，請聯繫客服');
             } else if (errorCode == 'auth/user-not-found') {
               that.goToRegister();
             } else {
               that.presentToast('信箱錯誤');
             }
           });*/
        } else {
          this.presentToast('請輸入密碼');
        }
      } else {
        this.presentToast('請輸入正確的手機格式');
      }
    } else {
      this.verifyEmail = false;
      this.presentToast('請輸入帳號');
    }
    // });
  }

  forgetPwd() {
    this.presentToast('請洽客服');
    // var userEmail = this.storeId + '@gmail.com';
    //this.afAuth.auth.sendPasswordResetEmail(userEmail);
  }

  // FBLogin() {
  //   this.afAuth.auth.signInWithPopup(new firebase.auth.FacebookAuthProvider())
  //   //this.afAuth.auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());
  // }
  // logout() {
  //   this.afAuth.auth.signOut();
  // }

  async goToRegister() {
    const alert = await this.alertController.create({
      header: '帳號未註冊，註冊新帳戶？',
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '註冊', handler: data => {
            this.navStorage.setItem('register', {
              shopPhone: this.shopPhone,
              password: this.userPwd
            });
            this.router.navigateByUrl('/register');
          }
        }
      ]
    });
    await alert.present();
  }



  // sendValidation() {
  //   var actionCodeSettings = {
  //     url: 'https://easypos-app.firebaseapp.com/__/auth/action',
  //     iOS: {
  //       bundleId: 'com.example.ios'
  //     },
  //     android: {
  //       packageName: 'com.example.android',
  //       installApp: true,
  //       minimumVersion: '12'
  //     },
  //     handleCodeInApp: true
  //   };
  //   this.afAuth.auth.currentUser.sendEmailVerification(actionCodeSettings)
  //     .then(() => { console.log(actionCodeSettings) })
  //     .catch(error => console.log(error));
  //   console.log('sendValidation');
  // }

  goBack() {
    this.navCtrl.goBack();
    //  this.router.navigateByUrl('/tabs/(orderList:orderList)');
  }
  goToClientLogin() {
    this.router.navigateByUrl('/clientLogin)');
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
  goToLINE() {
    this.iab.create('http://line.me/ti/g/wGo-nd-ZUq');
    //window.open('http://line.me/ti/g/wGo-nd-ZUq');
  }


  showKeyboard = false;
  focuskeyboard() {
    this.showKeyboard = true;
  }
  blurkeyboard() {
    this.showKeyboard = false;
  }

  //====================================fetchURL====================================================
  fetchURL(method: string, path: string, body: Object) {
    var option = { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) };
    var proxy = '';//'https://cors-anywhere.herokuapp.com/';
    const waitConn = setTimeout(() => {
      this.presentToast('請檢查網路連線。Check your connection.');
    }, 5000);
    if (method == 'get') {
      return new Promise<Object>((resolve, reject) => {
        this.loading.create().then((response) => {
          response.present();
          this.httpClient.get(proxy + path)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
            .subscribe(res => {
              this.loading.dismiss(); clearTimeout(waitConn); resolve(res);
            }, error => { this.loading.dismiss(); reject(error); console.log('httpClient_error', JSON.stringify(error)); });
        });
      });
    } else if (method == 'post') {
      return new Promise<Object>((resolve, reject) => {
        this.loading.create().then((response) => {
          response.present(); this.httpClient.post(proxy + path, body, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
            .subscribe(res => {
              this.loading.dismiss(); clearTimeout(waitConn); resolve(res);
            }, error => { this.loading.dismiss(); reject(error); console.log('httpClient_error', JSON.stringify(error)); });
        });
      });
    } else if (method == 'patch') {
      return new Promise<Object>((resolve, reject) => {
        this.loading.create().then((response) => {
          response.present(); this.httpClient.patch(proxy + path, body, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
            .subscribe(res => {
              this.loading.dismiss(); clearTimeout(waitConn); resolve(res);
            }, error => { this.loading.dismiss(); reject(error); console.log('httpClient_error', JSON.stringify(error)); });
        });
      });
    } else if (method == 'delete') {
      return new Promise<Object>((resolve, reject) => {
        this.loading.create().then((response) => {
          response.present(); this.httpClient.delete(proxy + path, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
            .subscribe(res => {
              this.loading.dismiss(); clearTimeout(waitConn); resolve(res);
            }, error => { this.loading.dismiss(); reject(error); console.log('httpClient_error', JSON.stringify(error)); });
        });
      });
    } else { alert('method不屬於其中'); }
  }
  //======================================================================================
}
