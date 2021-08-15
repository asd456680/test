import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { NavController } from '@ionic/angular';

import { ToastController } from '@ionic/angular';
import { AlertController } from '@ionic/angular';
import { ActionSheetController } from '@ionic/angular';


import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

import { isPlatform } from '@ionic/core';

import * as moment from 'moment';
import { NativeStorage } from '@ionic-native/native-storage/ngx';
import { LoadingController } from '@ionic/angular';
import { HTTP } from '@ionic-native/http/ngx';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import 'rxjs/add/operator/map';
import { stringify } from 'querystring';
import { promise } from 'protractor';


@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
})
export class RegisterPage implements OnInit {

  constructor(public navCtrl: NavController,
    public toastController: ToastController, public alertController: AlertController,
    private route: ActivatedRoute, private router: Router,
    public actionSheetController: ActionSheetController, private navStorage: NativeStorage,
    private http: HTTP, private httpClient: HttpClient, public loading: LoadingController
  ) { }

  storeId;
  userPwd;
  shopName;
  //shopPhone;

  version = '002';

  url = 'http://www.freeshops.co:3000';




  objectValues = Object.values;
  objectKeys = Object.keys;

  ngOnInit() { }

  ionViewWillEnter() {
    this.navStorage.getItem('register').then(
      data => {
        this.storeId = data.storeId;
        this.userPwd = data.password;
      },
      error => { }
    );
    //=====================================
  }
  login() {
    var body: object = {
      storeId: this.storeId,
      password: this.userPwd
    };
    this.fetchURL('post', this.url + '/shopInfo/logins', body)
      .then(res => {
        if (Object.values(res).length != 0) {
          this.navStorage.setItem('shopInfo', {
            status: 'Logged_in',
            shopName: res[0]['shopName'],
            version: res[0]['version'],
            nowUser: this.storeId,
            storeId: this.storeId,
            lastPage: 'register',
            identity: 'store'
          });
          this.router.navigateByUrl('/tabs/(menu:menu)');
        } else {
          this.presentToast('密碼錯誤');
          this.userPwd = '';
        }
      }).catch(e => { console.log('httpClient_error', e); });
  }
  register() {
    if (this.storeId) {
      if (this.shopName) {
        this.createDefaultData().then(async () => {
          await Promise.all([this.setDB_accounType(), this.setDB_accountList(), this.setDB_fee(), this.setDB_category()])
            .then(() => {
              //this.presentToast('新增預設資料');
              this.login();
            });
        });
        //this.router.navigateByUrl('/storeDetail/shopInfo)');
      } else {
        this.presentToast('輸入店名')
      }
    } else {
      this.presentToast('輸入電話');
    }
  }

  /*  });
     }).catch(error => {
       console.log(error);
       var errorCode = error.code;//var errorMessage = error.message;
       if (errorCode === 'auth/email-already-in-use') {
         this.presentToast('此用戶已被註冊');
         //this.verifyEmail = false;
       } else if (errorCode == 'auth/invalid-email') {
         this.presentToast('信箱格式錯誤');
         //this.verifyEmail = false;
       } else if (errorCode == 'auth/weak-password') {
         this.presentToast('密碼必須使用英數字混合，包含至少5個字元');
         //this.verifyPsw = false;
       } else { }
     });*/
  createDefaultData() {
    return new Promise<object>((resolve, reject) => {
      console.log('createDefaultData');
      this.presentToast('註冊帳號中...');
      var body: Object = {
        'storeId': this.storeId,
        'password': this.userPwd,
        'shopName': this.shopName,
        'shopPhone': this.storeId,
        'version': this.version,
        'identity': 'store',
        'shopType': 'fresh' //生鮮fresh 熟食Deli
      };

      this.fetchURL('post', this.url + '/shopInfo', body)
        .then(res => {
          var path = this.url + '/checkId';
          var body: Object = {
            'owerId': this.storeId,
            'identity': 'store'
          };
          this.fetchURL('post', path, body)
            .then(res => {
              this.presentToast('註冊成功');
              resolve();
              //this.router.navigateByUrl('/tabs/(shopList:shopList');
            }).catch(e => { console.log('httpClient_error', e); });
        }).catch(e => { console.log('httpClient_error', e); });
    });
  }
  setDB_accounType() {
    var accounType = {
      '現金': {
        accounType: '現金',
        storeId: this.storeId,
        showName: '現金'
      },
      /*'刷卡': {
            accounType: '刷卡',
            storeId: this.storeId,
            showName: '刷卡機'
      },*/
      'linePay': {
        accounType: 'linePay',
        storeId: this.storeId,
        showName: 'linePay'
      },
      '轉帳': {
        accounType: '轉帳',
        storeId: this.storeId,
        showName: '轉帳'
      },
      '自訂': {
        accounType: '自訂',
        storeId: this.storeId,
        showName: '自訂名稱'
      }
    }

    for (let i = 0; i < Object.values(accounType).length; i++) {
      const item = Object.values(accounType)[i];
      var path = this.url + '/accounType';
      console.log(item);
      var body: Object = item;
      this.setToDB(path, body).then(() => {
        i++;
        if (i == Object.values(accounType).length) { console.log('accounType成功') }
      });
    }
  }


  setDB_accountList() {
    var accountList = {
      'linePay': {
        accounType: 'linePay',
        account: 'linePay',
        categoryType: 'share',
        storeId: this.storeId,
      },
      'linePayMoney': {
        accounType: 'linePay',
        account: 'linePayMoney',
        categoryType: 'share',
        storeId: this.storeId,
      },
      '悠遊付': {
        accounType: '轉帳',
        account: '悠遊付',
        categoryType: 'income',
        storeId: this.storeId,
      },
      '街口': {
        accounType: '轉帳',
        account: '街口',
        categoryType: 'expense',
        storeId: this.storeId,
      },
      '員工1': {
        accounType: '員工代付',
        account: '員工1',
        categoryType: 'expense',
        storeId: this.storeId,
      },
      '員工2': {
        accounType: '員工代付',
        account: '員工2',
        categoryType: 'expense',
        storeId: this.storeId,
      },
      '員工3': {
        accounType: '員工代付',
        account: '員工3',
        categoryType: 'expense',
        storeId: this.storeId,
      },
      '未付帳款': {
        accounType: '支付方式',
        account: '未付帳款',
        categoryType: 'expense',
        storeId: this.storeId,
      },
      '未收帳款': {
        accounType: '收款方式',
        account: '未收帳款',
        categoryType: 'income',
        storeId: this.storeId,
        showInCheckOut: true
      },
      '收銀台A': {
        accounType: '現金',
        account: '收銀台A',
        categoryType: 'share',
        storeId: this.storeId,
        showInCheckOut: true
      },
      '中信': {
        accounType: '轉帳',
        account: '中信',
        categoryType: 'income',
        storeId: this.storeId,
      },
      '台新': {
        accounType: '轉帳',
        account: '台新',
        categoryType: 'share',
        storeId: this.storeId,
      },
      '國泰': {
        accounType: '轉帳',
        account: '國泰',
        categoryType: 'expense',
        storeId: this.storeId,
      }
    }

    for (let i = 0; i < Object.values(accountList).length; i++) {
      const item = Object.values(accountList)[i];
      var path = this.url + '/accountList';
      console.log(item);
      var body: Object = item;
      this.setToDB(path, body).then(() => {
        i++;
        if (i == Object.values(accountList).length) { console.log('accountList成功') }
      });
    }
  }

  setDB_fee() {
    var fee = {
      'deliveryArea': {
        fee: 0,
        storeId: this.storeId,
        feeKey: 'deliveryArea',
        feeName: '外送範圍'
      },
      'deliveryFee': {
        storeId: this.storeId,
        feeKey: 'deliveryFee',
        fee: 0,
        feeName: '外送費'
      },
      'serviceFee': {
        storeId: this.storeId,
        feeKey: 'serviceFee',
        fee: 0,
        feeName: '服務費'
      },
      'freeShipping': {
        storeId: this.storeId,
        feeKey: 'freeShipping',
        fee: 0,
        feeName: '滿額免運'
      }
    };

    for (let i = 0; i < Object.values(fee).length; i++) {
      const item = Object.values(fee)[i];
      var path = this.url + '/fee';
      console.log(item);
      var body: Object = item;
      this.setToDB(path, body).then(() => {
        i++;
        if (i == Object.values(fee).length) { console.log('fee成功') }
      });
    }
  }
  setDB_category() {
    var category = {
      '水電費': {
        storeId: this.storeId,
        categoryType: 'expense',
        category: '水電費'
      },
      '薪資': {
        storeId: this.storeId,
        categoryType: 'expense',
        category: '薪資'
      },
      '其他': {
        storeId: this.storeId,
        categoryType: 'income',
        category: '其他'
      },
      '取出零用金': {
        storeId: this.storeId,
        categoryType: 'transfer',
        category: '取出零用金'
      },
      '存入零用金': {
        storeId: this.storeId,
        categoryType: 'transfer',
        category: '存入零用金'
      }
    }
    for (let i = 0; i < Object.values(category).length; i++) {
      const item = Object.values(category)[i];
      var path = this.url + '/category';
      console.log(item);
      var body: Object = item;
      this.setToDB(path, body).then(() => {
        i++;
        if (i == Object.values(category).length) { console.log('category成功') }
      });
    }
  }
  setToDB(path, body) {
    return new Promise<any>((resolve, rejects) => {
      var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
      this.http.post(path, body, headers)
        .then(res => {
          resolve();
          var data = Object.values(JSON.parse(res.data));
        }).catch(e => {
          this.http_client('post', path, body)
            .then(res => {
              resolve();
            }).catch(e => { console.log('httpClient_error', e); });
        });
    });
  }

  async presentToast(message) {
    const toast = await this.toastController.create({
      position: 'middle',  //default:"bottom" | "middle" | "top"
      message: message,
      duration: 2000,
      cssClass: 'toastBlack',
    });
    toast.present();
  }

  goBack() {
    this.navCtrl.goBack();
    //this.router.navigateByUrl('/tabs/(orderList:orderList)');
  }

  ionViewDidEnter() { console.log('ionViewDidEnter'); }
  ionViewWillLeave() {
    var userKey = this.route.snapshot.paramMap.get('userKey');
    //  this.afDB.list('/register/' + userKey).remove();

    console.log('ionViewWillLeave');
  }
  ionViewDidLeave() { console.log('ionViewDidLeave'); }
  ngOnDestroy() { console.log('ngOnDestroy'); }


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
