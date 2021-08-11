import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { NavController } from '@ionic/angular';

import { AngularFireAuth } from 'angularfire2/auth';
import { AngularFireDatabase } from '@angular/fire/database';

import { ToastController } from '@ionic/angular';
import { AlertController } from '@ionic/angular';
import { LoadingController } from '@ionic/angular';

import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

import { ActionSheetController } from '@ionic/angular';
import * as moment from 'moment';

import * as firebase from 'firebase/app';


import { NativeStorage } from '@ionic-native/native-storage/ngx';
import { HTTP } from '@ionic-native/http/ngx';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import 'rxjs/add/operator/map'
import { stringify } from 'querystring';


@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPage implements OnInit {

  constructor(public navCtrl: NavController,
    public toastController: ToastController, public alertController: AlertController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private route: ActivatedRoute, private router: Router,
    public actionSheetController: ActionSheetController, private navStorage: NativeStorage,
    private http: HTTP, private httpClient: HttpClient, public loading: LoadingController
  ) { }


  storeId = 'store111';
  userId;
  userPwd;

  verifyEmail = true;

  respond_http = '';
  respond_http_error = '';

  url = 'http://www.freeshops.co:3000';

  ngOnInit() {
  } 
  ionViewWillEnter() {
    this.navStorage.getItem('shopInfo').then(data => {
      this.router.navigateByUrl('/tabs/(menu:menu)');
    });

  }


  check_shopInfo() {
    var path = this.url + '/checkId/logins/' + this.storeId;
    this.fetchURL('get', path, {})
      .then(res => {
        console.log(res);
        if (res[0]['count(*)'] == 1) {
          this.login();
        } else {
          this.goToRegister();
        }
      }).catch(e => { console.log('httpClient_error', e); });
  }

  checkIdentity(userDB) {
    console.log(userDB);
    userDB = userDB[0];

    if (userDB['identity'] == 'store') {
      console.log('store');
      this.navStorage.setItem('shopInfo', {
        lastPage: 'login',
        status: 'logged_in',
        nowUser: this.storeId,
        version: userDB['version'],
        shopName: userDB['shopName'],
        identity: userDB['identity'],
        storeId: this.storeId
      });
      this.router.navigateByUrl('/tabs/(menu:menu)');
    } else {
      console.log('client');
      this.navStorage.setItem('nowUser', {
        lastPage: 'login',
        status: 'logged_in',
        nowUser: this.storeId,
        version: userDB['version'],
        identity: userDB['identity'],
      });
      this.presentToast('請從網頁客戶端登入');
      this.router.navigateByUrl('/clientLogin');
    }
  }

  login() {
    if (this.storeId) {
      if (this.userPwd) {

        var path = this.url + '/shopInfo/logins';
        var body: Object = {
          'storeId': this.storeId,
          'password': this.userPwd
        };

        this.fetchURL('post', path, body)
          .then(res => {
            console.log(res, Boolean(res), Boolean([]));
            if (Object.values(res).length != 0) {
              this.checkIdentity(res);
            } else {
              this.presentToast('密碼錯誤');
              this.userPwd = '';
            }
          }).catch(e => { console.log('httpClient_error', e); });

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
      this.verifyEmail = false;
      this.presentToast('請輸入帳號');
    }
  }

  forgetPwd() {
    var userEmail = this.storeId + '@gmail.com';
    this.afAuth.auth.sendPasswordResetEmail(userEmail);
  }

  FBLogin() {
    this.afAuth.auth.signInWithPopup(new firebase.auth.FacebookAuthProvider())
    //this.afAuth.auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());
  }
  logout() {
    this.afAuth.auth.signOut();
  }

  async goToRegister() {
    const alert = await this.alertController.create({
      header: '帳號未註冊，註冊新帳戶？',
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '註冊', handler: data => {
            this.navStorage.setItem('register', {
              storeId: this.storeId,
              password: this.userPwd
            });
            this.router.navigateByUrl('/register');
          }
        }
      ]
    });
    await alert.present();
  }



  sendValidation() {
    var actionCodeSettings = {
      url: 'https://easypos-app.firebaseapp.com/__/auth/action',
      iOS: {
        bundleId: 'com.example.ios'
      },
      android: {
        packageName: 'com.example.android',
        installApp: true,
        minimumVersion: '12'
      },
      handleCodeInApp: true
    };
    this.afAuth.auth.currentUser.sendEmailVerification(actionCodeSettings)
      .then(() => { console.log(actionCodeSettings) })
      .catch(error => console.log(error));
    console.log('sendValidation');
  }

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
  //====================================fetchURL====================================================
  fetchURL(method, path, body) {
    return new Promise<object>((resolve, reject) => {
      var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
      if (method == 'get') {
        this.http.get(path, {}, headers)
          .then(res => {
            resolve(res.data);
          }).catch(e => {
            this.http_client('get', path, body)
              .then(res => {
                resolve(res);
              }).catch(e => { alert('getURL' + path); reject(); console.log('httpClient_error', e); });
          });
      } else if (method == 'post') {
        this.http.post(path, body, headers)
          .then(res => {
            resolve(res.data);
          }).catch(e => {
            this.http_client('post', path, body)
              .then(res => {
                resolve(res);
              }).catch(e => { alert('postURL' + path); reject(); console.log('httpClient_error', e); });
          });
      } else if (method == 'patch') {
        this.http.patch(path, body, headers)
          .then(res => {
            resolve(res.data);
          }).catch(e => {
            this.http_client('patch', path, body)
              .then(res => {
                resolve(res);
              }).catch(e => { alert('patchURL' + path); reject(); console.log('httpClient_error', e); });
          });
      } else if (method == 'delete') {
        this.http.delete(path, {}, headers)
          .then(res => {
            resolve(res.data);
          }).catch(e => {
            this.http_client('delete', path, {})
              .then(res => {
                resolve(res);
              }).catch(e => { alert('deleteURL' + path); reject(); console.log('httpClient_error', e); });
          });
      } else { alert('method不屬於其中'); }
    });
  }

  //====================================http_client====================================================

  http_client(method: string, path: string, body: Object) {
    var option = { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) };
    var proxy = '';//'https://cors-anywhere.herokuapp.com/';
    if (method == 'get') {
      return new Promise<Object>((resolve, reject) => {
        try {
          this.httpClient.get(proxy + path)
            .map(res => {
              resolve(res);
            }).subscribe(res => { });
        } catch (error) { console.log('httpClient_error', error); reject(error); }
      });
    } else if (method == 'post') {
      return new Promise<Object>((resolve, reject) => {
        try {
          this.httpClient.post(proxy + path, body, option)
            .map(res => {
              resolve(res);
            }).subscribe(res => { });
        } catch (error) { console.log('httpClient_error', error); reject(error); }
      });
    } else if (method == 'patch') {
      return new Promise<Object>((resolve, reject) => {
        try {
          this.httpClient.patch(proxy + path, body, option)
            .map(res => {
              resolve(res);
            }).subscribe(res => { });
        } catch (error) { console.log('httpClient_error', error); reject(error); }
      });
    } else if (method == 'delete') {
      return new Promise<Object>((resolve, reject) => {
        try {
          this.httpClient.delete(proxy + path, option)
            .map(res => {
              resolve(res);
            }).subscribe(res => { });
        } catch (error) { console.log('httpClient_error', error); reject(error); }
      });
    } else {

    }
  }

}
