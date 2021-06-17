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
  selector: 'app-client-login',
  templateUrl: './client-login.page.html',
  styleUrls: ['./client-login.page.scss'],
})
export class ClientLoginPage implements OnInit {

  constructor(public navCtrl: NavController,
    public toastController: ToastController, public alertController: AlertController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private route: ActivatedRoute, private router: Router,
    public actionSheetController: ActionSheetController, private navStorage: NativeStorage,
    private http: HTTP, private httpClient: HttpClient, public loading: LoadingController
  ) { }

  userId;
  userPwd;
  storeId;
  oldUserId;

  verifyEmail = true;
  version;
  identity;
  url = 'http://www.freeshops.co:3000';
  status;

  lastPage;
  orderkey;
  ngOnInit() {
    this.navStorage.getItem('nowUser').then(
      data => {
        if (data['lastPage'] == 'showMenu') {
          this.storeId = data['storeId']
        } else { this.storeId = ''; }
        if (data['lastPage']) { this.lastPage = data['lastPage']; } else { this.lastPage = ''; }
        if (this.lastPage == 'addressList') {
          this.navStorage.getItem('userData').then(
            data => {
              this.orderkey = data['orderkey'];
              this.storeId = data['storeId'];
              this.userId = data['userPhone'];
              this.oldUserId = data['userId'];
            }, error => { console.log(error); });
        }
      }, error => {
        this.storeId = '';
        this.userId = 'client111';
        this.userPwd = this.userId;
      });
  }


  //確認使用者身分  分流商家／使用者 > 
  //有帳號 checkId/logins //無帳號 login>register  clientLogin>直接註冊
  //有帳號商家 > Page login > 登入／註冊 > 驗證密碼shopInfo/logins > menu
  //有帳號使用者 > Page clientLogin > 登入／註冊 > 驗證密碼select clientLogin/userId/password > showmenu 

  check_identity() {
    var path = this.url + '/checkId/logins/' + this.userId;
    console.log(path);

    this.http.get(path, {}, {})
      .then(res => {
        var data = Object.values(JSON.parse(res.data));
        if (data[0]['count(*)'] == 1) {
          this.checkIdentity();
        } else {
          this.goToRegister();
        }
      }).catch(e => {
        this.http_client('get', path, {})
          .then(res => {
            console.log(res);
            if (res[0]['count(*)'] == 1) {
              this.checkIdentity();
            } else {
              this.goToRegister();
            }
          }).catch(e => { console.log('httpClient_error', e); });
      });
  }

  patchCart() {
    this.checkOrderkey().then(orderkey => {
      var body: Object = {
        'identity': this.userId
      };
      console.log(body);
      var path = this.url + '/cart/' + this.oldUserId + '/' + orderkey;
      var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
      this.http.patch(path, body, headers)
        .then(res => {
          var data = Object.values(JSON.parse(res.data));
          this.router.navigateByUrl('/addressList');
        }).catch(e => {
          this.http_client('patch', path, body)
            .then(res => {
              this.router.navigateByUrl('/addressList');
            }).catch(e => { console.log('httpClient_error', e); });
        });
    });
  }
  checkOrderkey() {
    return new Promise<string>((resolve, reject) => {
      var path = this.url + '/orderList/checkKey/' + this.storeId + '/' + this.orderkey;
      this.http.get(path, {}, {})
        .then(res => {
          var data = Object.values(JSON.parse(res.data));
          if (data[0]['count(*)'] == 0) {
            resolve(this.orderkey);
          } else {
            resolve(moment().unix().toString());
          }
        }).catch(e => {
          this.http_client('get', path, {})
            .then(res => {
              console.log(res);
              if (res[0]['count(*)'] == 0) {
                resolve(this.orderkey);
              } else {
                resolve(moment().unix().toString());
              }
            }).catch(e => { });
        });
    });

  }
  login() {
    if (this.userId) {
      if (this.userPwd) {
        var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
        var path = this.url + '/clientInfo/logins';
        var body: object = {
          userId: this.userId,
          password: this.userPwd
        };
        console.log(body);
        this.http.post(path, body, headers)
          .then(res => {
            var data = Object.values(JSON.parse(res.data));
            if (data.length != 0) {
              this.navStorage.getItem('nowUser').then(
                data => {
                  if (data['lastPage'] == 'showMenu') { this.storeId = data['storeId'] } else { this.storeId = ''; }
                  if (data['lastPage']) { this.lastPage = data['lastPage']; } else { this.lastPage = ''; }
                }, error => { this.storeId = ''; });
              if (this.storeId) {
                this.navStorage.setItem('nowUser', {
                  lastPage: 'clientLogin',
                  status: 'logged_in',
                  nowUser: this.userId,
                  storeId: this.storeId,
                  version: data[0]['version'],
                  identity: 'client'
                });
                if (this.lastPage == 'addressList') {
                  this.patchCart();
                } else {
                  this.router.navigateByUrl('/showMenu/' + this.storeId);
                }
              } else {
                this.navStorage.setItem('nowUser', {
                  lastPage: 'clientLogin',
                  status: 'logged_in',
                  nowUser: this.userId,
                  version: data[0]['version'],
                  identity: 'client'
                });
                this.router.navigateByUrl('/tabs/(shopList:shopList)');
              }
            } else {
              this.presentToast('密碼錯誤');
              this.userPwd = '';
            }
          }).catch(e => {
            this.http_client('post', path, body)
              .then(res => {
                console.log(res);
                if (Object.values(res).length != 0) {
                  this.navStorage.getItem('nowUser').then(
                    data => {
                      if (data['lastPage'] == 'showMenu') { this.storeId = data['storeId'] } else { this.storeId = ''; }
                    }, error => { this.storeId = ''; });
                  if (this.storeId) {
                    this.navStorage.setItem('nowUser', {
                      lastPage: 'clientLogin',
                      status: 'logged_in',
                      nowUser: this.userId,
                      storeId: this.storeId,
                      version: res[0]['version'],
                      identity: 'client'
                    });
                    this.router.navigateByUrl('/showMenu/' + this.storeId);
                  } else {
                    this.navStorage.setItem('nowUser', {
                      lastPage: 'clientLogin',
                      status: 'logged_in',
                      nowUser: this.userId,
                      version: res[0]['version'],
                      identity: 'client'
                    });
                    this.router.navigateByUrl('/tabs/(shopList:shopList)');
                  }
                } else {
                  this.presentToast('密碼錯誤');
                  this.userPwd = '';
                }
              }).catch(e => { console.log('httpClient_error', e); });
          });
      } else {
        this.presentToast('請輸入密碼');
      }
    } else {
      this.verifyEmail = false;
      this.presentToast('請輸入帳號');
    }
  }

  checkIdentity() {
    console.log();
    var path = this.url + '/checkId/' + this.userId;
    console.log(path);

    this.http.get(path, {}, {})
      .then(res => {
        var data = Object.values(JSON.parse(res.data));
        if (data[0]['identity'] == 'client') {
          console.log('client');
          this.login();
        } else {
          console.log('store');
          this.presentToast('請從網頁商家端登入');
          /* this.navStorage.setItem('nowUser', {
             lastPage: 'clientLogin',
             status: 'identity_error',
             identity: 'store',
             nowUser: this.userId,
             version: data['version'],
             shopName: data['shopName']
           });*/
          this.router.navigateByUrl('/login');
        }
      }).catch(e => {
        this.http_client('get', path, {})
          .then(res => {
            console.log(res);
            if (res[0]['identity'] == 'client') {
              console.log('client');
              this.login();
            } else {
              console.log('store');
              this.presentToast('請從網頁商家端登入');

              this.router.navigateByUrl('/login');
            }
          }).catch(e => { });
      });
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
              userId: this.userId,
              password: this.userPwd
            });
            var path = this.url + '/checkId';
            var body: Object = {
              'owerId': this.userId,
              'identity': 'client'
            };
            var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
            this.http.post(path, body, headers)
              .then(res => {
                var data = Object.values(JSON.parse(res.data));
                var path = this.url + '/clientInfo';
                this.version = '002';
                var body: Object = {
                  'userId': this.userId,
                  'password': this.userPwd,
                  'version': this.version,
                  'identity': 'client'
                };
                this.http.post(path, body, headers)
                  .then(res => {
                    this.presentToast('成功');
                    this.router.navigateByUrl('/tabs/(shopList:shopList');
                  }).catch(e => { console.log('httpClient_error', e); });
              }).catch(e => {
                console.log('httpClient_error', e);
                this.http_client('post', path, body)
                  .then(res => {
                    var path = this.url + '/clientInfo';
                    this.version = '002';
                    var body: Object = {
                      'userId': this.userId,
                      'password': this.userPwd,
                      'version': this.version,
                      'identity': 'client'
                    };
                    this.http_client('post', path, body)
                      .then(res => {
                        this.presentToast('成功');
                        this.router.navigateByUrl('/tabs/(shopList:shopList');
                      }).catch(e => { console.log('httpClient_error', e); });
                  }).catch(e => { console.log('httpClient_error', e); });
              });
          }
        }
      ]
    });
    await alert.present();
  }



  forgetPwd() {
    var userEmail = this.userId + '@gmail.com';
    this.afAuth.auth.sendPasswordResetEmail(userEmail);
  }

  FBLogin() {
    this.afAuth.auth.signInWithPopup(new firebase.auth.FacebookAuthProvider())
    //this.afAuth.auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());
  }
  logout() {


    this.afAuth.auth.signOut();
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

  async presentToast(message) {
    const toast = await this.toastController.create({
      position: 'middle',
      message: message,
      duration: 1500,
      cssClass: 'toastBlack'
    });
    toast.present();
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
