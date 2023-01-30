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
import { count } from 'rxjs/operators';
import { InAppBrowser } from '@ionic-native/in-app-browser/ngx';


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
    , private iab: InAppBrowser) { }

  storeId;
  userPwd;
  shopName;
  shopPhone: string;
  shopType = '';
  version = '002';

  url = 'http://www.freeshops.co:3000';




  objectValues = Object.values;
  objectKeys = Object.keys;

  ngOnInit() { }

  ionViewWillEnter() {
    this.navStorage.getItem('register').then(
      data => {
        this.shopPhone = data.shopPhone;
        this.userPwd = data.password;
      },
      error => { }
    );
    //=====================================
  }
  login() {

    var body: object = {
      shopPhone: this.shopPhone,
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
          this.presentLoading(5000).then(() => {
            this.presentToast('註冊成功');
            this.router.navigateByUrl('/tabs/(menu:menu)');
          });

        } else {
          this.presentToast('密碼錯誤');
          this.userPwd = '';
        }
      }).catch(e => { console.log('httpClient_error', e); });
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

  register() {
    if (this.shopPhone) {
      if (this.shopPhone.substring(0, 2) == '09') {
        if (this.shopPhone.length == 10) {
          if (this.shopName) {
            this.DB_register();
          } else {
            this.presentToast('輸入店名')
          }
        } else {
          this.presentToast('請輸入正確的手機格式');
        }
      } else {
        if (this.shopPhone.substring(0, 1) == '0') {
          if (this.shopPhone.length >= 9 && this.shopPhone.length <= 10) {
            if (this.shopName) {
              if (this.shopType) {
                this.DB_register();
              } else {
                this.presentToast('選擇類型');
              }
            } else {
              this.presentToast('輸入店名')
            }
          } else {
            this.presentToast('請輸入正確的電話格式，字數不正確');
          }
        } else {
          this.presentToast('須為0開頭。市話請加上區碼');
        }
      }
    } else {
      this.presentToast('輸入電話');
    }
  }
  pickerShopType(type) {
    // if (this.shopType == type) {
    //   this.shopType = '';
    //   this.presentToast('選擇店別');
    // } else {
      this.shopType = type;
    // }
    // console.log(this.shopType);
  }

  DB_register() {
    var path = this.url + '/shopInfo/sp/' + this.shopPhone;
    this.fetchURL('get', path, {})
      .then(res => {
        if (res[0]['count(*)'] == 1) {
          this.presentToast('電話已註冊，請回上頁登入');
        } else {
          this.createDefaultData().then(async () => {
            await Promise.all([this.setDB_menu(), this.setDB_prodSpec(), this.setDB_specifyList(),//])//, //, //])
            this.setDB_accounType(), this.setDB_accountList(), this.setDB_fee(), this.setDB_category()])
              .then(() => {
                //this.presentToast('新增預設資料');
                this.login();
              });
          });
        }
      }).catch(e => { console.log('httpClient_error', e); });
    //this.router.navigateByUrl('/storeDetail/shopInfo)');

  }
  createDefaultData() {
    function IDRandom() {
      var characters = "0123456789abcdefghijklmnopqrstuvwxyz"
      var passwordlength = 8
      var password = ""
      var n = 0
      var randomnumber = 0
      while (n < passwordlength) {
        n++
        randomnumber = Math.floor(characters.length * Math.random());
        password += characters.substring(randomnumber, randomnumber + 1)
      }//alert(password);
      return password;
    }
    this.storeId = IDRandom();
    return new Promise<object | void>((resolve, reject) => {
      console.log('createDefaultData');
      // console.log(this.shopType,Boolean(this.shopType))
      if(this.shopType){}else{this.shopType='restaurant';}
      var body: Object = {
        'storeId': this.storeId,
        'password': this.userPwd,
        'shopName': this.shopName,
        'shopPhone': this.shopPhone,
        'version': this.version,
        'identity': 'store',
        'shopType': this.shopType //生鮮fresh 熟食Deli
      };
      // console.log(body)
      this.fetchURL('post', this.url + '/shopInfo', body)
        .then(res => {
          var path = this.url + '/checkId';
          var body: Object = {
            'owerId': this.storeId,
            'identity': 'store'
          };
          this.fetchURL('post', path, body)
            .then(res => {
              resolve();
              //this.router.navigateByUrl('/tabs/(shopList:shopList');
            }).catch(e => { console.log('httpClient_error', e); });
        }).catch(e => { console.log('httpClient_error', e); });
    });
  }
  setDB_menu() {
    var classList = {
      '套餐': {
        storeId: this.storeId,
        className: '套餐'
      },
      '餐飲': {
        storeId: this.storeId,
        className: '餐飲'
      },
      '生鮮': {
        storeId: this.storeId,
        className: '生鮮'
      }
    }
    for (let i = 0; i < Object.values(classList).length; i++) {
      const item = Object.values(classList)[i];
      var path = this.url + '/menuClass';
      console.log(item);
      var body: Object = item;
      this.setToDB(path, body).then(() => {
        i++;
        if (i == Object.values(classList).length) { console.log('menuClass成功') }
      });
    }
    var prodList = {
      '炸豬排定食': {
        storeId: this.storeId,
        prodName: '炸豬排定食',
        className: '套餐',
        minPrice: '300'
      },
      '花生醬培根牛套餐': {
        storeId: this.storeId,
        prodName: '花生醬培根牛套餐',
        className: '套餐',
        minPrice: '280'
      },
      '茄汁義大利麵': {
        storeId: this.storeId,
        prodName: '茄汁義大利麵',
        className: '套餐',
        minPrice: '180'
      },
      '雞胸': {
        storeId: this.storeId,
        prodName: '雞胸',
        className: '生鮮',
        minPrice: '50'
      },
      '梅花豬': {
        storeId: this.storeId,
        prodName: '梅花豬',
        className: '生鮮',
        minPrice: '80'
      },
      '牛小排': {
        storeId: this.storeId,
        prodName: '牛小排',
        className: '生鮮',
        minPrice: '300'
      },
      '鮭魚': {
        storeId: this.storeId,
        prodName: '鮭魚',
        className: '生鮮',
        minPrice: '300'
      },

      '陽春麵': {
        storeId: this.storeId,
        prodName: '陽春麵',
        className: '餐飲',
        minPrice: '50'
      },
      '肉燥飯': {
        storeId: this.storeId,
        prodName: '肉燥飯',
        className: '餐飲',
        minPrice: '50'
      },
      '咖喱飯': {
        storeId: this.storeId,
        prodName: '咖喱飯',
        className: '餐飲',
        minPrice: '90'
      },
      '薯條': {
        storeId: this.storeId,
        prodName: '薯條',
        className: '餐飲',
        minPrice: '50'
      },
      '鮮奶茶': {
        storeId: this.storeId,
        prodName: '鮮奶茶',
        className: '餐飲',
        minPrice: '60'
      },
      '果茶': {
        storeId: this.storeId,
        prodName: '果茶',
        className: '餐飲',
        minPrice: '60'
      }
    }
    for (let i = 0; i < Object.values(prodList).length; i++) {
      const item = Object.values(prodList)[i];
      var path = this.url + '/menuList';
      console.log(item);
      var body: Object = item;
      this.setToDB(path, body).then(() => {
        i++;
        if (i == Object.values(prodList).length) { console.log('menuList成功') }
      });
    }
  }
  setDB_prodSpec() {
    var specify = {
      '炸豬排定食': {
        storeId: this.storeId,
        prodName: '炸豬排定食',
        price: 320,
        specName: '糙米飯＋蘿蔔湯'
      },
      '炸豬排定食1': {
        storeId: this.storeId,
        prodName: '炸豬排定食',
        price: 300,
        specName: '白飯＋蘿蔔湯'
      },
      '花生醬培根牛套餐0': {
        storeId: this.storeId,
        prodName: '花生醬培根牛套餐',
        price: 180,
        specName: '附中杯飲品'
      },
      '花生醬培根牛套餐': {
        storeId: this.storeId,
        prodName: '花生醬培根牛套餐',
        price: 220,
        specName: '炸物＋中杯飲品'
      },
      '花生醬培根牛套餐1': {
        storeId: this.storeId,
        prodName: '花生醬培根牛套餐',
        price: 230,
        specName: '甜點＋中杯飲品'
      },
      '花生醬培根牛套餐2': {
        storeId: this.storeId,
        prodName: '花生醬培根牛套餐',
        price: 300,
        specName: '炸物＋甜點＋中杯飲品'
      },
      '茄汁義大利麵': {
        storeId: this.storeId,
        prodName: '茄汁義大利麵',
        price: 150,
        specName: '餐包＋飲料'
      },
      '茄汁義大利麵1': {
        storeId: this.storeId,
        prodName: '茄汁義大利麵',
        price: 120,
        specName: '附飲料'
      },
      '雞胸': {
        storeId: this.storeId,
        prodName: '雞胸',
        price: 50,
        specName: '一片'
      },
      '梅花豬': {
        storeId: this.storeId,
        prodName: '梅花豬',
        price: 100,
        specName: '一斤'
      },
      '牛小排': {
        storeId: this.storeId,
        prodName: '牛小排',
        price: 300,
        specName: '一斤'
      },
      '鮭魚1': {
        storeId: this.storeId,
        prodName: '鮭魚',
        price: 100,
        specName: '週一到貨'
      },
      '鮭魚2': {
        storeId: this.storeId,
        prodName: '鮭魚',
        price: 100,
        specName: '週三到貨'
      },

      '陽春麵': {
        storeId: this.storeId,
        prodName: '陽春麵',
        price: 50,
        specName: '大'
      },
      '肉燥飯': {
        storeId: this.storeId,
        prodName: '肉燥飯',
        price: 35,
        specName: '中'
      },
      '咖喱飯': {
        storeId: this.storeId,
        prodName: '咖喱飯',
        price: 100,
        specName: '中'
      },
      '薯條': {
        storeId: this.storeId,
        prodName: '薯條',
        price: 50,
        specName: ''
      },

      '鮮奶茶': {
        storeId: this.storeId,
        prodName: '鮮奶茶',
        price: 60,
        specName: '500ml'
      },
      '果茶': {
        storeId: this.storeId,
        prodName: '果茶',
        price: 50,
        specName: '500ml'
      }
    }
    for (let i = 0; i < Object.values(specify).length; i++) {
      const item = Object.values(specify)[i];
      var path = this.url + '/prod_specify';
      console.log(item);
      var body: Object = item;
      this.setToDB(path, body).then(() => {
        i++;
        if (i == Object.values(specify).length) { console.log('prod_specify成功') }
      });
    }
  }
  setDB_specifyList() {
    var specifyList = {
      '珍珠': {
        storeId: this.storeId,
        specName: '珍珠',
        price: 5
      },
      '可樂': {
        storeId: this.storeId,
        specName: '可樂',
        price: 10
      },
      '副餐薯條': {
        storeId: this.storeId,
        specName: '副餐薯條',
        price: 0
      },
      '雞翅x2': {
        storeId: this.storeId,
        specName: '雞翅x2',
        price: 10
      },
      '提袋': {
        storeId: this.storeId,
        specName: '提袋',
        price: 10
      }
    }
    for (let i = 0; i < Object.values(specifyList).length; i++) {
      const item = Object.values(specifyList)[i];
      var path = this.url + '/specifyList';
      console.log(item);
      var body: Object = item;
      this.setToDB(path, body).then(() => {
        i++;
        if (i == Object.values(specifyList).length) { console.log('specifyList成功') }
      });
    }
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
        showInCheckOut: 0
      },
      'linePayMoney': {
        accounType: 'linePay',
        account: 'linePayMoney',
        categoryType: 'share',
        storeId: this.storeId,
        showInCheckOut: 1
      },
      /*'悠遊付': {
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
      },*/
      '收銀台A': {
        accounType: '現金',
        account: '收銀台A',
        categoryType: 'share',
        storeId: this.storeId,
        showInCheckOut: 1
      },
      '台新': {
        accounType: '轉帳',
        account: '台新',
        categoryType: 'share',
        storeId: this.storeId,
        showInCheckOut: 0
      },
      '國泰': {
        accounType: '轉帳',
        account: '國泰',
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
      },
      'discount': {
        storeId: this.storeId,
        feeKey: 'discount',
        fee: 0,
        feeName: '店舖公告'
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
      var path = this.url + '/categoryList';
      console.log(item);
      var body: Object = item;
      this.setToDB(path, body).then(() => {
        i++;
        if (i == Object.values(category).length) { console.log('category成功') }
      });
    }
  }
  setToDB(path, body) {
    return new Promise<void>((resolve, rejects) => {
      this.fetchURL('post', path, body)
        .then(res => {
          resolve();
        }).catch(e => { console.log('httpClient_error', e); });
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
  goToLINE() {
    this.iab.create('http://line.me/ti/g/wGo-nd-ZUq');
    //window.open('http://line.me/ti/g/wGo-nd-ZUq');
  }

  ionViewDidEnter() { console.log('ionViewDidEnter'); }
  ionViewWillLeave() {
    var userKey = this.route.snapshot.paramMap.get('userKey');
    //  this.afDB.list('/register/' + userKey).remove();

    console.log('ionViewWillLeave');
  }
  ionViewDidLeave() { console.log('ionViewDidLeave'); }
  ngOnDestroy() { console.log('ngOnDestroy'); }

  async presentLoading(sec) {
    const loading = await this.loading.create({
      cssClass: 'my-custom-class',
      translucent: true,
      message: '註冊帳號中......',
      duration: sec
    });
    await loading.present();
    const { role, data } = await loading.onDidDismiss();
  }

  //====================================fetchURL====================================================
  fetchURL(method, path, body) {
    return new Promise<object>((resolve, reject) => {
      var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
      if (method == 'get') {
        //this.http.get(path, {}, headers).then(res => {resolve(res.data);}).catch(e => {
        this.http_client('get', path, body)
          .then(res => {
            resolve(res);
          }).catch(e => { alert('getURL' + path); reject(); console.log('httpClient_error', e); });
        //   });
      } else if (method == 'post') {
        //this.http.post(path, body, headers).then(res => {resolve(res.data);}).catch(e => {
        this.http_client('post', path, body)
          .then(res => {
            resolve(res);
          }).catch(e => { alert('postURL' + path); reject(); console.log('httpClient_error', e); });
        //  });
      } else if (method == 'patch') {
        //this.http.patch(path, body, headers).then(res => {resolve(res.data);}).catch(e => {
        this.http_client('patch', path, body)
          .then(res => {
            resolve(res);
          }).catch(e => { alert('patchURL' + path); reject(); console.log('httpClient_error', e); });
        //   });
      } else if (method == 'delete') {
        //this.http.delete(path, {}, headers).then(res => {resolve(res.data);}).catch(e => {
        this.http_client('delete', path, {})
          .then(res => {
            resolve(res);
          }).catch(e => { alert('deleteURL' + path); reject(); console.log('httpClient_error', e); });
        //   });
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
