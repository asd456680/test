



import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs/Observable';

import { NavController } from '@ionic/angular';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

import { AlertController } from '@ionic/angular';
import { ToastController } from '@ionic/angular';
import { LocalNotifications } from '@ionic-native/local-notifications/ngx';

import { ActionSheetController } from '@ionic/angular';
import { PickerController } from '@ionic/angular';

import * as moment from 'moment';

import { LoadingController } from '@ionic/angular';
import { NativeStorage } from '@ionic-native/native-storage/ngx';
import { HTTP } from '@ionic-native/http/ngx';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import 'rxjs/add/operator/map'
import { ChangeDetectorRef } from '@angular/core';

import { CheckService } from '../check.service'
import { Platform } from '@ionic/angular';


import { InAppBrowser } from '@ionic-native/in-app-browser/ngx';
import { Clipboard } from '@ionic-native/clipboard/ngx';
//import { Firebase } from '@ionic-native/firebase/ngx';
import { Push, PushObject, PushOptions } from '@ionic-native/push/ngx';
import * as CryptoJS from 'crypto-js';
//import { ClientModule, Config, QuotationPayloadBuilder, OrderPayloadBuilder, IQuotation } from '../../delivery-nodejs-sdk/src';


@Component({
  selector: 'app-test-c',
  templateUrl: './test-c.page.html',
  styleUrls: ['./test-c.page.scss'],
})
export class TestCPage implements OnInit {


  constructor(
    private localNotifications: LocalNotifications,
    public alertController: AlertController, public toastController: ToastController,
    public navCtrl: NavController, private router: Router, private route: ActivatedRoute,
    public actionSheetController: ActionSheetController, private picker: PickerController,
    private navStorage: NativeStorage,
    private http: HTTP, private httpClient: HttpClient, public loading: LoadingController,
    private changeRef: ChangeDetectorRef, public check: CheckService
    , public platform: Platform

  ) { }

  objectValues = Object.values;
  objectKeys = Object.keys;

  orderBy(key: string, prop) {
    var item = Object.values(prop).sort(function (one, two) {
      return one[key] > two[key] ? 1 : -1;
    });
    return item;
  }

  orderByTime(prop: object) {
    var spec: any[] = Object.values(prop).sort(function (one, two) {//return one['createTime'] - two['createTime'];
      return parseInt(moment(one['createTime']).format('YYYYMMDDHHmmss')) - parseInt(moment(two['createTime']).format('YYYYMMDDHHmmss'));
    });
    return spec;
  }

  url = 'http://www.freeshops.co:3000';

  storeId;
  userId;
  status;
  identity;
  orderkey;

  custDetail = {};
  searchPhone;
  pageName;

  //==========================
  cart;
  showDate = '選擇取餐時間';
  mealStyle;
  //============deliveryCard==============


  deliveryCard = false;
  //============table==============

  tableCard = false;
  table = "選擇桌號 / 排位取號";
  chooseItem;
  tableClassList = {};


  nameList = [];
  tableUpdate = false;
  adults = 0;
  kids = 0;

  //==========================

  cust;
  custKey;
  phone;
  name;
  city;
  dist;
  road;
  custRemark;
  //page = 'add';
  nowUser;

  ngOnInit() { }

  ionViewDidEnter() { console.log('ionViewDidEnter'); }
  checkLogin() {
    return new Promise<string>((resolve, reject) => {
      this.navStorage.getItem('nowUser')
        .then(nowUser => {
          this.nowUser = nowUser;
          if (nowUser['nowUser']) {//alert(JSON.stringify(nowUser));
            this.fetchURL('get', this.url + '/checkId/' + nowUser['nowUser'], {}).then(owerId => {//alert('已註冊' + nowUser['nowUser'] + JSON.stringify(owerId));
              //alert('已註冊' + nowUser['nowUser'] + data[0]['count(*)']);
              if (owerId[0]['identity'] == 'store') {
                reject();
              } else {
                this.status = 'logout';
                resolve(nowUser);
              }
            }).catch(e => {//alert('http checkId/logins _false');
              this.status = 'logout';
              alert('請關閉視窗重新再試');
            });
          } else {//alert('未註冊' + data[0]['count(*)']);
            this.status = 'logout';//alert('false data[count0]');
            alert('請關閉視窗重新再試');
          }
        }, error => { //無商家資料 改確認客戶//alert('checkLogin > nowUser> error無資料');
          reject();
        });
    });
  }

  ionViewWillEnter() {
    console.log('ionViewWillEnter');
    this.platform.ready().then(() => {
      this.checkLogin().then(data => {        //this.navStorage.getItem('nowUser').then(data => {  }, error => { //無資料//alert('checkLogin > nowUser> error無資料');          });
        this.nowUser = data;
        this.userId = data['nowUser'];
        this.storeId = data['storeId'];
        this.status = data['status'];
        this.identity = data['identity'];
        this.getCart().then(custKey => {
          this.getCustAddress(custKey);
          this.updateDatetime();
          this.getFee();
        });
        //============================================
      }).catch(() => {//alert(JSON.stringify(data) + '__identity=client');
        this.userId = 'x01f5l4t';
        this.storeId = 'x01f5l4t';
        this.identity = 'store';
        this.orderkey = 'v7yjkqzj';
        this.getCart().then(custKey => {
          this.getCustAddress(custKey);
          this.updateDatetime();
          this.getFee();
        });
        //    /*    */ alert('請關閉視窗重新再試');
      });
    });
  }

  getCart() {
    return new Promise((resolve, reject) => {
      console.log('getCart_', this.orderkey);
      var path = this.url + '/cart/count/' + this.userId;
      this.fetchURL('get', path, {}).then(res => {
        var data = res[0];
        if (data['count(*)'] == 0) {
          alert('請關閉視窗重新再試');
          this.goBack();
        } else {
          var path = this.url + '/cart/' + this.userId;
          this.fetchURL('get', path, {}).then(res => {
            var data = res[0];
            this.cart = data;
            this.mealStyle = data['mealStyle'];
            this.orderkey = data['orderkey'];
            this.cust = data['custKey'];
            resolve(data['custKey']);
          }).catch(e => { });
        }
      }).catch(e => {
        alert('請關閉視窗重新再試');
        this.goBack();
      });
    });
  }


  getCustAddress(custKey) {
    this.navStorage.getItem('custAddress')
      .then(data => {
        //alert('custKey__' + custKey + '__' + JSON.stringify(data));
        this.cust = data;
        this.custKey = data['custKey'];
        this.phone = data['phone'];
        this.name = data['name'];
        this.city = data['city'];
        this.dist = data['dist'];
        this.road = data['road'];
        this.custRemark = data['custRemark'];
        this.changeRef.detectChanges();
      }, error => {
        this.fetchURL('get', this.url + '/custDetail/' + this.userId + '/' + custKey, {})
          .then(res => {
            var data = res[0];
            this.cust = data;
            this.custKey = data['custKey'];
            this.phone = data['phone'];
            this.name = data['name'];
            this.city = data['city'];
            this.dist = data['dist'];
            this.road = data['road'];
            this.custRemark = data['custRemark'];
          }).catch(e => { alert('請輸入客戶資料'); console.log('httpClient_error', e); });
      });
  }


  setDeli;
  showDeli;
  getFee() {
    var path = this.url + '/fee/' + this.storeId;
    this.fetchURL('get', path, {})
      .then(res => {
        console.log(res);
        for (const key in res) {
          const item = res[key];
          if (item['feeKey'] == 'freeShipping') {
            this.setDeli = item['freeShippingConditions'];
            console.log(this.setDeli);
          }
        }
        this.showDeli = this.setDeli.split('\n');
        //alert(this.showDeli);
      }).catch(e => { console.log('httpClient_error', e); });
  }


  getCustList() {
    var path = this.url + '/custDetail/' + this.userId;
    this.fetchURL('get', path, {})
      .then(data => {
        if (Object.values(data).length) { //this.custDetail = data;
          for (const key in data) {
            const cust = data[key];
            this.custDetail[cust['custKey']] = cust;
          }
        } else {
          this.presentToast('尚未新增客戶');
        }
      }).catch(e => {

      });
  }

  editCust(cust) {
    return new Promise<void>((resolve, reject) => {
      console.log(cust);
      if (cust) {
        if (cust == 'orderOnTheSpot') {
          this.cust = 'orderOnTheSpot';
          this.name = '現場顧客';
          this.phone = '';
          this.city = '';
          this.dist = '';
          this.road = '';
          this.custKey = 'orderOnTheSpot';
          this.custRemark = '';
          resolve();
        } else {
          this.cust = cust;
          this.custKey = cust['custKey'];
          this.phone = cust['phone'];
          this.name = cust['name'];
          this.city = cust['city'];
          this.dist = cust['dist'];
          this.road = cust['road'];
          this.custRemark = cust['custRemark'];
          resolve();
        }
      } else {//清空
        this.cust = false;
        this.phone = '';
        this.name = '';
        this.city = '';
        this.dist = '';
        this.road = '';
        this.custKey = 'clear';
        this.custRemark = '';
        this.searchBlur(false);
        resolve();
      }
    });
  }


  saveAddress(cust) {
    console.log('saveAddress', cust);
    if (cust) {
      this.cust = cust;
      this.custKey = cust['custKey'];
      this.phone = cust['phone'];
      this.name = cust['name'];
      this.city = cust['city'];
      this.dist = cust['dist'];
      this.road = cust['road'];
    }
    if (this.mealStyle == '外送') {
      console.log(Boolean(this.city), this.dist, this.road);
      if (this.city && this.dist && this.road) {
        this.updateAddress();
      } else {
        this.presentToast('外送需輸入地址');
      }
    } else if (this.mealStyle == '內用') {
      if (this.table && this.table != '選擇桌號 / 排位取號') {
        this.updateAddress();
      } else {
        this.presentToast('選擇桌號 / 排位取號');
      }
    } else {
      this.updateAddress();
    }
  }


  //================================================================
  updateAddress() {
    if (!this.custRemark) { this.custRemark = ''; }
    if (this.phone) {
      if (!this.name) { this.name = ''; }
      //alert(''custKey_' + this.custKey);
      if (this.custKey) {
        var cartBody: Object = {
          tableNo: this.table,
          custKey: this.custKey
        };
      } else {// add & select//alert('"add & select");
        var custKey = moment().unix();
        var cartBody: Object = {
          tableNo: this.table,
          custKey: custKey
        };
        this.checkLogin().then(setDB => {//alert('identity==store');
          var body: Object = {
            storeId: this.userId,
            custKey: custKey,
            phone: this.phone,
            name: this.name,
            city: this.city,
            dist: this.dist,
            road: this.road,
            custRemark: this.custRemark
          };
          this.cust = body;
          console.log('updateAddress', this.url + '/custDetail', this.cust, body);
          //alert(this.status);
          //if (this.status == 'logged_in') {
          this.fetchURL('post', this.url + '/custDetail', body)
            .then(res => {
            }).catch(e => { console.log('httpClient_error', e); });
        }).catch(setNav => {//identity==client
        });
        //  }
      }
      this.navStorage.setItem('custAddress', {
        userId: this.userId,
        storeId: this.storeId,
        custKey: custKey,
        phone: this.phone,
        name: this.name,
        city: this.city,
        dist: this.dist,
        road: this.road,
        custRemark: this.custRemark
        // }).then(() => { this.navStorage.getItem('custAddress').then(data => alert(JSON.stringify(data)));
      });
      var path = this.url + '/cart/' + this.userId + '/' + this.orderkey;
      var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
      this.fetchURL('patch', path, cartBody)
        .then(res => {
          this.goBack();
          //  this.checkLogin2();
        }).catch(e => { console.log('httpClient_error', e); });
    } else {
      this.presentToast('電話必填');
    }
  }

  checkLogin2() {
    var path = this.url + '/checkId/logins/' + this.userId;
    console.log(path);

    this.http.get(path, {}, {})
      .then(res => {
        var data = Object.values(JSON.parse(res.data));
        if (data[0]['count(*)'] == 1) {
          this.goBack();
        } else {
          this.goBack();//this.goToLogin();
        }
      }).catch(e => {
        this.http_client('get', path, {})
          .then(res => {
            console.log(res);
            if (res[0]['count(*)'] == 1) {
              this.goBack();
            } else {
              this.goBack();//this.goToLogin();
            }
          }).catch(e => { console.log('httpClient_error', e); });
      });
  }
  async goToLogin() {
    const alert = await this.alertController.create({
      header: '尚未登入用戶，是否前往登入？',//message: msg, subHeader: msg,
      buttons: [
        {
          text: '繼續訂購', role: 'cancel', cssClass: 'secondary', handler: () => {
            this.goBack();
            console.log('取消');
          }
        }, {
          text: '註冊/登入', handler: data => {
            this.navStorage.setItem('shopInfo', {
              nowUser: this.userId,
              storeId: this.storeId,
              lastPage: 'addressList',
              orderkey: this.orderkey,
              status: 'logout',
              identity: 'client'
            });

            this.navStorage.setItem('userData', {
              orderkey: this.orderkey,
              userId: this.userId,
              storeId: this.storeId,
              userPhone: this.phone,
              userName: this.name
            });
            this.router.navigateByUrl('/clientLogin');
          }
        }
      ]
    });
    await alert.present();
  }

  showButton = '新增收件地址';

  async chooseCustAction(cust) {
    const actionSheet = await this.actionSheetController.create({
      buttons: [
        {
          text: '編輯', icon: 'md-create', handler: () => {
            this.editCust(cust);
            this.showButton = '編輯用戶';
          }
        }, {
          text: '刪除', icon: 'ios-trash', handler: () => {
            this.deleteAddress(cust['custKey']); console.log('刪除');
            // delete this.custDetail[cust['custKey']];
          }
        },
        { text: '取消', role: 'cancel', handler: () => { console.log('Cancel clicked', cust); } }
      ]
    });
    await actionSheet.present();
  }

  async deleteAddress(key) {
    const alert = await this.alertController.create({
      header: '確定刪除？',
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '確定', handler: data => {

            var path = this.url + '/custDetail/' + this.userId + '/' + key;

            this.http.delete(path, {}, {})
              .then(res => {
                var data = Object.values(JSON.parse(res.data));
                this.getCustList();
              }).catch(e => {
                this.http_client('delete', path, {})
                  .then(res => {
                    this.getCustList();
                  }).catch(e => { console.log('httpClient_error', e); });
              });
          }
        }
      ]
    });
    await alert.present();
  }

  async chooseCity() {
    var citys = [{ text: '台北市', value: '台北市' }, { text: '新北市', value: '新北市' }]//, { text: '基隆市', value: '基隆市' }, { text: '桃園市', value: '桃園市' }, { text: '新竹縣', value: '新竹縣' }, { text: '新竹市', value: '新竹市' }, { text: '苗栗縣', value: '苗栗縣' }, { text: '彰化縣', value: '彰化縣' }, { text: '臺中市', value: '臺中市' }, { text: '南投縣', value: '南投縣' }, { text: '雲林縣', value: '雲林縣' }, { text: '嘉義縣', value: '嘉義縣' }, { text: '嘉義市', value: '嘉義市' }, { text: '台南市', value: '台南市' }, { text: '高雄市', value: '高雄市' }, { text: '屏東縣', value: '屏東縣' }, { text: '宜蘭縣', value: '宜蘭縣' }, { text: '花蓮縣', value: '花蓮縣' }, { text: '臺東縣', value: '臺東縣' }, { text: '澎湖縣', value: '澎湖縣' }, { text: '金門縣', value: '金門縣' }, { text: '連江縣', value: '連江縣' }]
    //var citys = [{ text: '台北市', value: '台北市' }, { text: '新北市', value: '新北市' }, { text: '基隆市', value: '基隆市' }, { text: '桃園市', value: '桃園市' }, { text: '新竹縣', value: '新竹縣' }, { text: '新竹市', value: '新竹市' }, { text: '苗栗縣', value: '苗栗縣' }, { text: '彰化縣', value: '彰化縣' }, { text: '臺中市', value: '臺中市' }, { text: '南投縣', value: '南投縣' }, { text: '雲林縣', value: '雲林縣' }, { text: '嘉義縣', value: '嘉義縣' }, { text: '嘉義市', value: '嘉義市' }, { text: '台南市', value: '台南市' }, { text: '高雄市', value: '高雄市' }, { text: '屏東縣', value: '屏東縣' }, { text: '宜蘭縣', value: '宜蘭縣' }, { text: '花蓮縣', value: '花蓮縣' }, { text: '臺東縣', value: '臺東縣' }, { text: '澎湖縣', value: '澎湖縣' }, { text: '金門縣', value: '金門縣' }, { text: '連江縣', value: '連江縣' }]
    const picker = await this.picker.create({
      columns: [{ name: 'city', options: citys }],
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '確定', handler: data => {
            this.city = data['city'].value;
            this.changeRef.detectChanges();
          }
        }]
    });
    await picker.present();
  }

  async chooseDist() {
    var dists;
    switch (this.city) {
      case '台北市': { //dists=['中正區','大同區','中山區','松山區','大安區','萬華區','信義區','士林區','北投區','內湖區','南港區','文山區'];
        dists = [{ text: '文山區', value: '文山區' }, { text: '信義區', value: '信義區' }, { text: '大安區', value: '大安區' }, { text: '中正區', value: '中正區' }, { text: '大同區', value: '大同區' }, { text: '中山區', value: '中山區' }, { text: '松山區', value: '松山區' }, { text: '萬華區', value: '萬華區' }, { text: '士林區', value: '士林區' }, { text: '北投區', value: '北投區' }, { text: '內湖區', value: '內湖區' }, { text: '南港區', value: '南港區' }]; break;
      } case '新北市': { //dists=['板橋區','新莊區','中和區','永和區','土城區','樹林區','三峽區','鶯歌區','三重區','蘆洲區','五股區','泰山區','林口區','八里區','淡水區','三芝區','石門區','金山區','萬里區','汐止區','瑞芳區','貢寮區','平溪區','雙溪區','新店區','深坑區','石碇區','坪林區','烏來區'];
        dists = [{ text: '新店區', value: '新店區' }, { text: '中和區', value: '中和區' }, { text: '永和區', value: '永和區' }, { text: '板橋區', value: '板橋區' }, { text: '三重區', value: '三重區' }, { text: '蘆洲區', value: '蘆洲區' }, { text: '新莊區', value: '新莊區' }, { text: '土城區', value: '土城區' }, { text: '樹林區', value: '樹林區' }, { text: '三峽區', value: '三峽區' }, { text: '鶯歌區', value: '鶯歌區' }, { text: '五股區', value: '五股區' }, { text: '泰山區', value: '泰山區' }, { text: '林口區', value: '林口區' }, { text: '八里區', value: '八里區' }, { text: '淡水區', value: '淡水區' }, { text: '三芝區', value: '三芝區' }, { text: '石門區', value: '石門區' }, { text: '金山區', value: '金山區' }, { text: '萬里區', value: '萬里區' }, { text: '汐止區', value: '汐止區' }, { text: '瑞芳區', value: '瑞芳區' }, { text: '貢寮區', value: '貢寮區' }, { text: '平溪區', value: '平溪區' }, { text: '雙溪區', value: '雙溪區' }, { text: '深坑區', value: '深坑區' }, { text: '石碇區', value: '石碇區' }, { text: '坪林區', value: '坪林區' }, { text: '烏來區', value: '烏來區' }]; break;
      }/* case '基隆市': { //dists=['仁愛區','中正區','信義區','中山區','安樂區','暖暖區','七堵區'];
          dists = [{ text: '仁愛區', value: '仁愛區' }, { text: '中正區', value: '中正區' }, { text: '信義區', value: '信義區' }, { text: '中山區', value: '中山區' }, { text: '安樂區', value: '安樂區' }, { text: '暖暖區', value: '暖暖區' }, { text: '七堵區', value: '七堵區' }]; break;
        } case '桃園市': { //dists=['桃園區','中壢區','平鎮區','八德區','楊梅區','蘆竹區','大溪區','龍潭區','龜山區','大園區','觀音區','新屋區','復興區'];
          dists = [{ text: '桃園區', value: '桃園區' }, { text: '中壢區', value: '中壢區' }, { text: '平鎮區', value: '平鎮區' }, { text: '八德區', value: '八德區' }, { text: '楊梅區', value: '楊梅區' }, { text: '蘆竹區', value: '蘆竹區' }, { text: '大溪區', value: '大溪區' }, { text: '龍潭區', value: '龍潭區' }, { text: '龜山區', value: '龜山區' }, { text: '大園區', value: '大園區' }, { text: '觀音區', value: '觀音區' }, { text: '新屋區', value: '新屋區' }, { text: '復興區', value: '復興區' }]; break;
        } case '新竹縣': { //dists=['竹北市','竹東鎮','新埔鎮','關西鎮','湖口鄉','新豐鄉','峨眉鄉','寶山鄉','北埔鄉','芎林鄉','橫山鄉','尖石鄉','五峰鄉'];
          dists = [{ text: '竹北市', value: '竹北市' }, { text: '竹東鎮', value: '竹東鎮' }, { text: '新埔鎮', value: '新埔鎮' }, { text: '關西鎮', value: '關西鎮' }, { text: '湖口鄉', value: '湖口鄉' }, { text: '新豐鄉', value: '新豐鄉' }, { text: '峨眉鄉', value: '峨眉鄉' }, { text: '寶山鄉', value: '寶山鄉' }, { text: '北埔鄉', value: '北埔鄉' }, { text: '芎林鄉', value: '芎林鄉' }, { text: '橫山鄉', value: '橫山鄉' }, { text: '尖石鄉', value: '尖石鄉' }, { text: '五峰鄉', value: '五峰鄉' }]; break;
        } case '新竹市': { //dists=['東區','北區','香山區'];
          dists = [{ text: '東區', value: '東區' }, { text: '北區', value: '北區' }, { text: '香山區', value: '香山區' }]; break;
        } case '苗栗縣': { //dists=['苗栗市','頭份市','竹南鎮','後龍鎮','通霄鎮','苑裡鎮','卓蘭鎮','造橋鄉','西湖鄉','頭屋鄉','公館鄉','銅鑼鄉','三義鄉','大湖鄉','獅潭鄉','三灣鄉','南庄鄉','泰安鄉'];
          dists = [{ text: '苗栗市', value: '苗栗市' }, { text: '頭份市', value: '頭份市' }, { text: '竹南鎮', value: '竹南鎮' }, { text: '後龍鎮', value: '後龍鎮' }, { text: '通霄鎮', value: '通霄鎮' }, { text: '苑裡鎮', value: '苑裡鎮' }, { text: '卓蘭鎮', value: '卓蘭鎮' }, { text: '造橋鄉', value: '造橋鄉' }, { text: '西湖鄉', value: '西湖鄉' }, { text: '頭屋鄉', value: '頭屋鄉' }, { text: '公館鄉', value: '公館鄉' }, { text: '銅鑼鄉', value: '銅鑼鄉' }, { text: '三義鄉', value: '三義鄉' }, { text: '大湖鄉', value: '大湖鄉' }, { text: '獅潭鄉', value: '獅潭鄉' }, { text: '三灣鄉', value: '三灣鄉' }, { text: '南庄鄉', value: '南庄鄉' }, { text: '泰安鄉', value: '泰安鄉' }]; break;
        } case '彰化縣': { //dists=['彰化市','員林市','和美鎮','鹿港鎮','溪湖鎮','二林鎮','田中鎮','北斗鎮','花壇鄉','芬園鄉','大村鄉','永靖鄉','伸港鄉','線西鄉','福興鄉','秀水鄉','埔心鄉','埔鹽鄉','大城鄉','芳苑鄉','竹塘鄉','社頭鄉','二水鄉','田尾鄉','埤頭鄉','溪州鄉'];
          dists = [{ text: '彰化市', value: '彰化市' }, { text: '員林市', value: '員林市' }, { text: '和美鎮', value: '和美鎮' }, { text: '鹿港鎮', value: '鹿港鎮' }, { text: '溪湖鎮', value: '溪湖鎮' }, { text: '二林鎮', value: '二林鎮' }, { text: '田中鎮', value: '田中鎮' }, { text: '北斗鎮', value: '北斗鎮' }, { text: '花壇鄉', value: '花壇鄉' }, { text: '芬園鄉', value: '芬園鄉' }, { text: '大村鄉', value: '大村鄉' }, { text: '永靖鄉', value: '永靖鄉' }, { text: '伸港鄉', value: '伸港鄉' }, { text: '線西鄉', value: '線西鄉' }, { text: '福興鄉', value: '福興鄉' }, { text: '秀水鄉', value: '秀水鄉' }, { text: '埔心鄉', value: '埔心鄉' }, { text: '埔鹽鄉', value: '埔鹽鄉' }, { text: '大城鄉', value: '大城鄉' }, { text: '芳苑鄉', value: '芳苑鄉' }, { text: '竹塘鄉', value: '竹塘鄉' }, { text: '社頭鄉', value: '社頭鄉' }, { text: '二水鄉', value: '二水鄉' }, { text: '田尾鄉', value: '田尾鄉' }, { text: '埤頭鄉', value: '埤頭鄉' }, { text: '溪州鄉', value: '溪州鄉' }]; break;
        } case '臺中市': { //dists=['中區','東區','南區','西區','北區','北屯區','西屯區','南屯區','太平區','大里區','霧峰區','烏日區','豐原區','后里區','石岡區','東勢區','新社區','潭子區','大雅區','神岡區','大肚區','沙鹿區','龍井區','梧棲區','清水區','大甲區','外埔區','大安區','和平區'];
          dists = [{ text: '中區', value: '中區' }, { text: '東區', value: '東區' }, { text: '南區', value: '南區' }, { text: '西區', value: '西區' }, { text: '北區', value: '北區' }, { text: '北屯區', value: '北屯區' }, { text: '西屯區', value: '西屯區' }, { text: '南屯區', value: '南屯區' }, { text: '太平區', value: '太平區' }, { text: '大里區', value: '大里區' }, { text: '霧峰區', value: '霧峰區' }, { text: '烏日區', value: '烏日區' }, { text: '豐原區', value: '豐原區' }, { text: '后里區', value: '后里區' }, { text: '石岡區', value: '石岡區' }, { text: '東勢區', value: '東勢區' }, { text: '新社區', value: '新社區' }, { text: '潭子區', value: '潭子區' }, { text: '大雅區', value: '大雅區' }, { text: '神岡區', value: '神岡區' }, { text: '大肚區', value: '大肚區' }, { text: '沙鹿區', value: '沙鹿區' }, { text: '龍井區', value: '龍井區' }, { text: '梧棲區', value: '梧棲區' }, { text: '清水區', value: '清水區' }, { text: '大甲區', value: '大甲區' }, { text: '外埔區', value: '外埔區' }, { text: '大安區', value: '大安區' }, { text: '和平區', value: '和平區' }]; break;
        } case '南投縣': { //dists=['南投市','埔里鎮','草屯鎮','竹山鎮','集集鎮','名間鄉','鹿谷鄉','中寮鄉','魚池鄉','國姓鄉','水里鄉','信義鄉','仁愛鄉'];
          dists = [{ text: '南投市', value: '南投市' }, { text: '埔里鎮', value: '埔里鎮' }, { text: '草屯鎮', value: '草屯鎮' }, { text: '竹山鎮', value: '竹山鎮' }, { text: '集集鎮', value: '集集鎮' }, { text: '名間鄉', value: '名間鄉' }, { text: '鹿谷鄉', value: '鹿谷鄉' }, { text: '中寮鄉', value: '中寮鄉' }, { text: '魚池鄉', value: '魚池鄉' }, { text: '國姓鄉', value: '國姓鄉' }, { text: '水里鄉', value: '水里鄉' }, { text: '信義鄉', value: '信義鄉' }, { text: '仁愛鄉', value: '仁愛鄉' }]; break;
        } case '雲林縣': { //dists=['斗六市','斗南鎮','虎尾鎮','西螺鎮','土庫鎮','北港鎮','林內鄉','古坑鄉','大埤鄉','莿桐鄉','褒忠鄉','二崙鄉','崙背鄉','麥寮鄉','臺西鄉','東勢鄉','元長鄉','四湖鄉','口湖鄉','水林鄉'];
          dists = [{ text: '斗六市', value: '斗六市' }, { text: '斗南鎮', value: '斗南鎮' }, { text: '虎尾鎮', value: '虎尾鎮' }, { text: '西螺鎮', value: '西螺鎮' }, { text: '土庫鎮', value: '土庫鎮' }, { text: '北港鎮', value: '北港鎮' }, { text: '林內鄉', value: '林內鄉' }, { text: '古坑鄉', value: '古坑鄉' }, { text: '大埤鄉', value: '大埤鄉' }, { text: '莿桐鄉', value: '莿桐鄉' }, { text: '褒忠鄉', value: '褒忠鄉' }, { text: '二崙鄉', value: '二崙鄉' }, { text: '崙背鄉', value: '崙背鄉' }, { text: '麥寮鄉', value: '麥寮鄉' }, { text: '臺西鄉', value: '臺西鄉' }, { text: '東勢鄉', value: '東勢鄉' }, { text: '元長鄉', value: '元長鄉' }, { text: '四湖鄉', value: '四湖鄉' }, { text: '口湖鄉', value: '口湖鄉' }, { text: '水林鄉', value: '水林鄉' }]; break;
        } case '嘉義縣': { //dists=['太保市','朴子市','布袋鎮','大林鎮','民雄鄉','溪口鄉','新港鄉','六腳鄉','東石鄉','義竹鄉','鹿草鄉','水上鄉','中埔鄉','竹崎鄉','梅山鄉','番路鄉','大埔鄉','阿里山鄉'];
          dists = [{ text: '太保市', value: '太保市' }, { text: '朴子市', value: '朴子市' }, { text: '布袋鎮', value: '布袋鎮' }, { text: '大林鎮', value: '大林鎮' }, { text: '民雄鄉', value: '民雄鄉' }, { text: '溪口鄉', value: '溪口鄉' }, { text: '新港鄉', value: '新港鄉' }, { text: '六腳鄉', value: '六腳鄉' }, { text: '東石鄉', value: '東石鄉' }, { text: '義竹鄉', value: '義竹鄉' }, { text: '鹿草鄉', value: '鹿草鄉' }, { text: '水上鄉', value: '水上鄉' }, { text: '中埔鄉', value: '中埔鄉' }, { text: '竹崎鄉', value: '竹崎鄉' }, { text: '梅山鄉', value: '梅山鄉' }, { text: '番路鄉', value: '番路鄉' }, { text: '大埔鄉', value: '大埔鄉' }, { text: '阿里山鄉', value: '阿里山鄉' }]; break;
        } case '嘉義市': { //dists=['東區','西區'];
          dists = [{ text: '東區', value: '東區' }, { text: '西區', value: '西區' }]; break;
        } case '台南市': { //dists=['中西區','東區','南區','北區','安平區','安南區','永康區','歸仁區','新化區','左鎮區','玉井區','楠西區','南化區','仁德區','關廟區','龍崎區','官田區','麻豆區','佳里區','西港區','七股區','將軍區','學甲區','北門區','新營區','後壁區','白河區','東山區','六甲區','下營區','柳營區','鹽水區','善化區','大內區','山上區','新市區','安定區'];
          dists = [{ text: '中西區', value: '中西區' }, { text: '東區', value: '東區' }, { text: '南區', value: '南區' }, { text: '北區', value: '北區' }, { text: '安平區', value: '安平區' }, { text: '安南區', value: '安南區' }, { text: '永康區', value: '永康區' }, { text: '歸仁區', value: '歸仁區' }, { text: '新化區', value: '新化區' }, { text: '左鎮區', value: '左鎮區' }, { text: '玉井區', value: '玉井區' }, { text: '楠西區', value: '楠西區' }, { text: '南化區', value: '南化區' }, { text: '仁德區', value: '仁德區' }, { text: '關廟區', value: '關廟區' }, { text: '龍崎區', value: '龍崎區' }, { text: '官田區', value: '官田區' }, { text: '麻豆區', value: '麻豆區' }, { text: '佳里區', value: '佳里區' }, { text: '西港區', value: '西港區' }, { text: '七股區', value: '七股區' }, { text: '將軍區', value: '將軍區' }, { text: '學甲區', value: '學甲區' }, { text: '北門區', value: '北門區' }, { text: '新營區', value: '新營區' }, { text: '後壁區', value: '後壁區' }, { text: '白河區', value: '白河區' }, { text: '東山區', value: '東山區' }, { text: '六甲區', value: '六甲區' }, { text: '下營區', value: '下營區' }, { text: '柳營區', value: '柳營區' }, { text: '鹽水區', value: '鹽水區' }, { text: '善化區', value: '善化區' }, { text: '大內區', value: '大內區' }, { text: '山上區', value: '山上區' }, { text: '新市區', value: '新市區' }, { text: '安定區', value: '安定區' }]; break;
        } case '高雄市': { //dists=['楠梓區','左營區','鼓山區','三民區','鹽埕區','前金區','新興區','苓雅區','前鎮區','旗津區','小港區','鳳山區','大寮區','鳥松區','林園區','仁武區','大樹區','大社區','岡山區','路竹區','橋頭區','梓官區','彌陀區','永安區','燕巢區','田寮區','阿蓮區','茄萣區','湖內區','旗山區','美濃區','內門區','杉林區','甲仙區','六龜區','茂林區','桃源區','那瑪夏區'];
          dists = [{ text: '楠梓區', value: '楠梓區' }, { text: '左營區', value: '左營區' }, { text: '鼓山區', value: '鼓山區' }, { text: '三民區', value: '三民區' }, { text: '鹽埕區', value: '鹽埕區' }, { text: '前金區', value: '前金區' }, { text: '新興區', value: '新興區' }, { text: '苓雅區', value: '苓雅區' }, { text: '前鎮區', value: '前鎮區' }, { text: '旗津區', value: '旗津區' }, { text: '小港區', value: '小港區' }, { text: '鳳山區', value: '鳳山區' }, { text: '大寮區', value: '大寮區' }, { text: '鳥松區', value: '鳥松區' }, { text: '林園區', value: '林園區' }, { text: '仁武區', value: '仁武區' }, { text: '大樹區', value: '大樹區' }, { text: '大社區', value: '大社區' }, { text: '岡山區', value: '岡山區' }, { text: '路竹區', value: '路竹區' }, { text: '橋頭區', value: '橋頭區' }, { text: '梓官區', value: '梓官區' }, { text: '彌陀區', value: '彌陀區' }, { text: '永安區', value: '永安區' }, { text: '燕巢區', value: '燕巢區' }, { text: '田寮區', value: '田寮區' }, { text: '阿蓮區', value: '阿蓮區' }, { text: '茄萣區', value: '茄萣區' }, { text: '湖內區', value: '湖內區' }, { text: '旗山區', value: '旗山區' }, { text: '美濃區', value: '美濃區' }, { text: '內門區', value: '內門區' }, { text: '杉林區', value: '杉林區' }, { text: '甲仙區', value: '甲仙區' }, { text: '六龜區', value: '六龜區' }, { text: '茂林區', value: '茂林區' }, { text: '桃源區', value: '桃源區' }, { text: '那瑪夏區', value: '那瑪夏區' }]; break;
        } case '屏東縣': { //dists=['屏東市','潮州鎮','東港鎮','恆春鎮','萬丹鄉','長治鄉','麟洛鄉','九如鄉','里港鄉','鹽埔鄉','高樹鄉','萬巒鄉','內埔鄉','竹田鄉','新埤鄉','枋寮鄉','新園鄉','崁頂鄉','林邊鄉','南州鄉','佳冬鄉','琉球鄉','車城鄉','滿州鄉','枋山鄉','霧臺鄉','瑪家鄉','泰武鄉','來義鄉','春日鄉','獅子鄉','牡丹鄉','三地門鄉'];
          dists = [{ text: '屏東市', value: '屏東市' }, { text: '潮州鎮', value: '潮州鎮' }, { text: '東港鎮', value: '東港鎮' }, { text: '恆春鎮', value: '恆春鎮' }, { text: '萬丹鄉', value: '萬丹鄉' }, { text: '長治鄉', value: '長治鄉' }, { text: '麟洛鄉', value: '麟洛鄉' }, { text: '九如鄉', value: '九如鄉' }, { text: '里港鄉', value: '里港鄉' }, { text: '鹽埔鄉', value: '鹽埔鄉' }, { text: '高樹鄉', value: '高樹鄉' }, { text: '萬巒鄉', value: '萬巒鄉' }, { text: '內埔鄉', value: '內埔鄉' }, { text: '竹田鄉', value: '竹田鄉' }, { text: '新埤鄉', value: '新埤鄉' }, { text: '枋寮鄉', value: '枋寮鄉' }, { text: '新園鄉', value: '新園鄉' }, { text: '崁頂鄉', value: '崁頂鄉' }, { text: '林邊鄉', value: '林邊鄉' }, { text: '南州鄉', value: '南州鄉' }, { text: '佳冬鄉', value: '佳冬鄉' }, { text: '琉球鄉', value: '琉球鄉' }, { text: '車城鄉', value: '車城鄉' }, { text: '滿州鄉', value: '滿州鄉' }, { text: '枋山鄉', value: '枋山鄉' }, { text: '霧臺鄉', value: '霧臺鄉' }, { text: '瑪家鄉', value: '瑪家鄉' }, { text: '泰武鄉', value: '泰武鄉' }, { text: '來義鄉', value: '來義鄉' }, { text: '春日鄉', value: '春日鄉' }, { text: '獅子鄉', value: '獅子鄉' }, { text: '牡丹鄉', value: '牡丹鄉' }, { text: '三地門鄉', value: '三地門鄉' }]; break;
        } case '宜蘭縣': { //dists=['宜蘭市','頭城鎮','羅東鎮','蘇澳鎮','礁溪鄉','壯圍鄉','員山鄉','冬山鄉','五結鄉','三星鄉','大同鄉','南澳鄉'];
          dists = [{ text: '宜蘭市', value: '宜蘭市' }, { text: '頭城鎮', value: '頭城鎮' }, { text: '羅東鎮', value: '羅東鎮' }, { text: '蘇澳鎮', value: '蘇澳鎮' }, { text: '礁溪鄉', value: '礁溪鄉' }, { text: '壯圍鄉', value: '壯圍鄉' }, { text: '員山鄉', value: '員山鄉' }, { text: '冬山鄉', value: '冬山鄉' }, { text: '五結鄉', value: '五結鄉' }, { text: '三星鄉', value: '三星鄉' }, { text: '大同鄉', value: '大同鄉' }, { text: '南澳鄉', value: '南澳鄉' }]; break;
        } case '花蓮縣': { //dists=['花蓮市','鳳林鎮','玉里鎮','新城鄉','吉安鄉','壽豐鄉','光復鄉','豐濱鄉','瑞穗鄉','富里鄉','秀林鄉','萬榮鄉','卓溪鄉'];
          dists = [{ text: '花蓮市', value: '花蓮市' }, { text: '鳳林鎮', value: '鳳林鎮' }, { text: '玉里鎮', value: '玉里鎮' }, { text: '新城鄉', value: '新城鄉' }, { text: '吉安鄉', value: '吉安鄉' }, { text: '壽豐鄉', value: '壽豐鄉' }, { text: '光復鄉', value: '光復鄉' }, { text: '豐濱鄉', value: '豐濱鄉' }, { text: '瑞穗鄉', value: '瑞穗鄉' }, { text: '富里鄉', value: '富里鄉' }, { text: '秀林鄉', value: '秀林鄉' }, { text: '萬榮鄉', value: '萬榮鄉' }, { text: '卓溪鄉', value: '卓溪鄉' }]; break;
        } case '臺東縣': { //dists=['臺東市','成功鎮','關山鎮','長濱鄉','池上鄉','東河鄉','鹿野鄉','卑南鄉','大武鄉','綠島鄉','太麻里鄉','海端鄉','延平鄉','金峰鄉','達仁鄉','蘭嶼鄉'];
          dists = [{ text: '臺東市', value: '臺東市' }, { text: '成功鎮', value: '成功鎮' }, { text: '關山鎮', value: '關山鎮' }, { text: '長濱鄉', value: '長濱鄉' }, { text: '池上鄉', value: '池上鄉' }, { text: '東河鄉', value: '東河鄉' }, { text: '鹿野鄉', value: '鹿野鄉' }, { text: '卑南鄉', value: '卑南鄉' }, { text: '大武鄉', value: '大武鄉' }, { text: '綠島鄉', value: '綠島鄉' }, { text: '太麻里鄉', value: '太麻里鄉' }, { text: '海端鄉', value: '海端鄉' }, { text: '延平鄉', value: '延平鄉' }, { text: '金峰鄉', value: '金峰鄉' }, { text: '達仁鄉', value: '達仁鄉' }, { text: '蘭嶼鄉', value: '蘭嶼鄉' }]; break;
        } case '澎湖縣': { //dists=['馬公市','湖西鄉','白沙鄉','西嶼鄉','望安鄉','七美鄉'];
          dists = [{ text: '馬公市', value: '馬公市' }, { text: '湖西鄉', value: '湖西鄉' }, { text: '白沙鄉', value: '白沙鄉' }, { text: '西嶼鄉', value: '西嶼鄉' }, { text: '望安鄉', value: '望安鄉' }, { text: '七美鄉', value: '七美鄉' }]; break;
        } case '金門縣': { //dists=['金城鎮','金湖鎮','金沙鎮','金寧鄉','烈嶼鄉','烏坵鄉'];
          dists = [{ text: '金城鎮', value: '金城鎮' }, { text: '金湖鎮', value: '金湖鎮' }, { text: '金沙鎮', value: '金沙鎮' }, { text: '金寧鄉', value: '金寧鄉' }, { text: '烈嶼鄉', value: '烈嶼鄉' }, { text: '烏坵鄉', value: '烏坵鄉' }]; break;
        } case '連江縣': { //dists=['南竿鄉','北竿鄉','莒光鄉','東引鄉'];
          dists = [{ text: '南竿鄉', value: '南竿鄉' }, { text: '北竿鄉', value: '北竿鄉' }, { text: '莒光鄉', value: '莒光鄉' }, { text: '東引鄉', value: '東引鄉' }]; break;
        }*/
      default: { console.log('其他縣市'); break; }
    }
    const picker = await this.picker.create({
      columns: [{ name: 'dist', options: dists }],
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '確定', handler: data => {
            this.dist = data['dist'].value; console.log(this.dist);
            this.deliveryCard = true;
            this.changeRef.detectChanges();
          }
        }]
    });
    await picker.present();
  }
  /*
    presentDeliveryCard(deliveryCard) {
      console.log(this.deliveryCard);
      if (deliveryCard) {
        this.deliveryCard = true;
        console.log('打開card');
      } else {
        this.deliveryCard = false;
        console.log('false 關掉card');
      }
    }*/
  presentDeliveryCard() {
    console.log(this.deliveryCard);
    if (this.deliveryCard) {
      this.deliveryCard = false;
      this.changeRef.detectChanges();
      console.log('關掉card');
    } else {
      this.deliveryCard = true;
      console.log('打開card');
    }
  }


  ionViewWillLeave() {
    //this.page = 'add';
    this.phone = '';
    this.name = '';
    this.city = '';
    this.dist = '';
    this.road = '';
    this.table = "選擇桌號 / 排位取號";
    this.tableCard = false;
  }

  searchInput(e) {
    var custDetail = this.custDetail;
    const value = e.target.value;
    if (value && value.trim() != '') {
      this.custDetail = Object.values(custDetail).filter((item) => {
        return (item['phone'].indexOf(value) > -1);
      });
    }
  }
  searchBlur(e) {
    console.log('searchBlur');
    this.searchPhone = '';
    this.getCustList();
  }

  goBack() {
    /*
    var upperLayer;
    this.afDB.database.ref(this.userId + '/upperLayer').once('value', function (snapshot) {
      upperLayer = snapshot.val(); console.log(upperLayer);
    }).then(e => {
      if (upperLayer) {
        if (upperLayer == 'menuPage') {
          this.router.navigateByUrl('/tabs/(menu:menu)');
        } else if (upperLayer == 'storePage') {
          this.router.navigateByUrl('/tabs/(store:store)');
        } else if (upperLayer == 'checkOutPage') {
          this.router.navigateByUrl('/checkOut');
        } else {
          this.router.navigateByUrl('/tabs/(menu:menu)');
        }
      } else { }
    });
    this.navStorage.setItem('nowUser', {
      storeId: this.storeId,
      nowUser: this.userId,
      identity: this.identity,
      lastPage: 'addressList',
      status: 'logged_in'
    });*/
    this.navCtrl.goBack();
  }

  doRefresh(event) {
    this.getCustList();
    this.searchPhone = '';
    setTimeout(() => {
      this.presentToast('更新完成');
      event.target.complete();
    }, 2000);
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

  goToMenu() {
    console.log('goTo Menu');
    this.router.navigateByUrl('/cs/' + this.storeId);

  }
  //============================table===============================

  presentTable() {
    if (this.tableCard) {
      this.tableCard = false;
      console.log('關掉card');
    } else {
      if (!this.chooseItem) { this.chooseItem = '排位取號'; }
      this.tableCard = true;
      this.getTable();
      console.log('打開card');
    }
  }

  getTable() {
    var path = this.url + '/tableClass/' + this.storeId;
    this.http.get(path, {}, {})
      .then(res => {
        var data = Object.values(JSON.parse(res.data));
        data.forEach(item => {
          this.tableClassList[item['tableClass']] = item;
        });
        var path = this.url + '/tableList/' + this.storeId;
        this.http.get(path, {}, {})
          .then(res => {
            var data = Object.values(JSON.parse(res.data));
            data.forEach(item => {
              if (this.tableClassList[item['tableClass']]['tableList']) { } else { this.tableClassList[item['tableClass']]['tableList'] = {}; }
              this.tableClassList[item['tableClass']]['tableList'][item['tableNo']] = item;
              console.log(item, this.tableClassList);
              this.nameList.push(item['tableNo']);
            });
          }).catch(e => { });
      }).catch(e => {
        this.http_client('get', path, {})
          .then(res => {
            Object.values(res).forEach(item => {
              this.tableClassList[item['tableClass']] = item;
            });
            var path = this.url + '/tableList/' + this.storeId;
            this.http_client('get', path, {})
              .then(res => {
                Object.values(res).forEach(item => {
                  if (this.tableClassList[item['tableClass']]['tableList']) { } else { this.tableClassList[item['tableClass']]['tableList'] = {}; }
                  this.tableClassList[item['tableClass']]['tableList'][item['tableNo']] = item;
                  console.log(item, this.tableClassList);
                  this.nameList.push(item['tableNo']);
                });
              }).catch(e => { console.log('httpClient_error', e); });
          }).catch(e => { console.log('httpClient_error', e); });
      });
  }

  chooseTable(item) {
    this.chooseItem = item;
    console.log(item);
  }

  selectTable() {
    this.table = this.chooseItem;
    this.cart['tableNo'] = this.table;
    var path = this.url + '/cart/' + this.userId + '/' + this.orderkey;
    var body: Object = {
      'tableNo': this.table
    };
    var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
    this.http.patch(path, body, headers)
      .then(res => {
        var data = Object.values(JSON.parse(res.data));
      }).catch(e => {
        this.http_client('patch', path, body)
          .then(res => { }).catch(e => { console.log('httpClient_error', e); });
      });
    this.presentTable();
  }

  async deleteTable(oldTableClass) {
    console.log(oldTableClass);
    const alert = await this.alertController.create({
      header: '確定刪除「' + oldTableClass + '」區域？',
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '確定', handler: data => {
            var path = this.url + '/tableClass/' + this.storeId + '/' + oldTableClass;
            this.http.delete(path, {}, {})
              .then(res => {
                var data = Object.values(JSON.parse(res.data));
              }).catch(e => {
                this.http_client('delete', path, {})
                  .then(res => { }).catch(e => { console.log('httpClient_error', e); });
              });
            var path = this.url + '/tableList/' + this.storeId + '/' + oldTableClass;
            this.http.delete(path, {}, {})
              .then(res => {
                var data = Object.values(JSON.parse(res.data));
              }).catch(e => {
                this.http_client('delete', path, {})
                  .then(res => { }).catch(e => { console.log('httpClient_error', e); });
              });

            // this.afDB.list(this.userId + '/setting/table/tableClass/' + oldTableClass).remove();
            // this.afDB.list(this.userId + '/setting/table/tableItem/' + oldTableClass).remove();
            this.tableUpdate = true;
            this.ngOnInit();
            console.log('deleteTable', this.tableUpdate);
          }
        }
      ]
    });
    await alert.present();
  }
  async addTable() {
    const alert = await this.alertController.create({
      header: '桌號名稱',
      message: '輸入起始編號 及 結束編號',
      inputs: [{ name: 'tableClass', type: 'text', placeholder: '座位區命名' }, { name: 'startNumber', type: 'tel', placeholder: '起始編號' }, { name: 'endNumber', type: 'tel', placeholder: '結束編號' }],
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '確定', handler: data => {
            if (!data.tableClass || !data.endNumber || !data.startNumber) {
              if (!data.tableClass) { this.presentToast('區域未命名'); }
              if (!data.startNumber) { this.presentToast('未輸入起始值'); }
              if (!data.endNumber) { this.presentToast('未輸入結束值'); }
            } else {

              var validaTable = this.nameList.some(item => { return item == data.tableClass; });
              console.log('validaTable', validaTable, 'nameList', this.nameList);
              if (validaTable) {
                this.presentToast('區域名稱已存在');
              } else {
                var startNumber = parseInt(data.startNumber);
                var endNumber = parseInt(data.endNumber);
                if (startNumber > endNumber) {
                  var tmp = startNumber; startNumber = endNumber; endNumber = tmp;
                } else {
                  var createTime = moment().format('YYYYMMDDHHmmss');
                  this.tableClassList[data.tableClass] = {
                    'tableClass': data.tableClass,
                    createTime: createTime
                  };

                  var path = this.url + '/tableClass';
                  var body: Object = {
                    'storeId': 'store111',
                    'tableClass': data.tableClass,
                  }
                  var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
                  this.http.post(path, body, headers)
                    .then(res => {
                      var data = Object.values(JSON.parse(res.data));
                    }).catch(e => {
                      this.http_client('post', path, body)
                        .then(res => { }).catch(e => { console.log('httpClient_error', e); });
                    });

                  for (var i = startNumber; i <= endNumber; i++) {
                    var tableNumber = data.tableClass + i; console.log(tableNumber);
                    this.tableClassList[data.tableClass]['tableList'] = {};
                    this.tableClassList[data.tableClass]['tableList'][tableNumber] = {
                      'tableClass': data.tableClass,
                      'tableNo': tableNumber,
                      createTime: createTime
                    };
                    var body: Object = {
                      'storeId': 'store111',
                      'tableClass': data.tableClass,
                      'tableNo': tableNumber
                    }
                    var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
                    this.http.post(path, body, headers)
                      .then(res => {
                        var data = Object.values(JSON.parse(res.data));
                      }).catch(e => {
                        this.http_client('post', this.url + '/tableList', body)
                          .then(res => { }).catch(e => { console.log('httpClient_error', e); });
                      });

                    this.tableUpdate = true;
                    this.ngOnInit(); console.log('addTable');
                  }
                }
              }
            }
          }
        }
      ]
    });
    await alert.present();
  }
  //================================================================



  //==============================datetimePicker==================================

  //================================================================
  async datetimePicker() {
    var now = moment();//.add(9, 'months');
    var nowMon = now.format('MM');
    var nextMon = now.add(1, 'months').format('MM');
    var mon = [];
    mon[0] = { text: parseInt(nowMon) + '月', value: nowMon };
    mon[1] = { text: parseInt(nextMon) + '月', value: nextMon };
    //console.log(mon);
    var day = [];
    for (var i = 0; i < 31; i++) {
      if (i < 9) { var d = '0' + (i + 1).toString(); } else { var d = (i + 1).toString(); }
      day[i] = { text: parseInt(d) + '日', value: d };//console.log(day[i]);
    } //console.log(day);
    var hour = [];
    var startTime = 8; var endTime = 23;
    for (var i = 0; i < (endTime - startTime + 1); i++) {
      if ((i + startTime) < 10) { var h = '0' + (i + startTime).toString(); } else { var h = (i + startTime).toString(); }
      hour[i] = { text: h, value: h };
    } //console.log(hour);
    var min = [];
    min = [{ text: '00', value: '00' }, { text: '15', value: 15 }, { text: '30', value: 30 }, { text: '45', value: 45 }];
    const picker = await this.picker.create({
      columns: [
        { name: 'space', options: [{ text: '', value: '' }] }, { name: 'mons', options: mon }, { name: 'days', options: day, selectedIndex: parseInt(now.format('DD')) - 1 }, { name: 'hours', options: hour, selectedIndex: parseInt(now.format('HH')) - 8 },
        { name: 'space', options: [{ text: ':', value: '' }] }, { name: 'mins', options: min }, { name: 'space', options: [{ text: '', value: '' }] }
      ], buttons: [{
        text: '取消', handler: () => {
          this.showDate = '立即出餐';
          var nowDate = moment().format('YYYY-MM-DDTHH:mm:ss');
          this.setDateTime(nowDate);
        }
      }, {
        text: '確定', handler: data => {
          var nowTime = moment().format('YYYYMMDDHHmmss');
          console.log(parseInt(nowTime.substring(0, 4) + data.mons.value + data.days.value + data.hours.value + data.mins.value));
          if (parseInt(nowTime.substring(0, 4) + data.mons.value + data.days.value + data.hours.value + data.mins.value) < parseInt(nowTime.substring(0, 12))) {
            this.presentToast('時間已過，更改為「立即出餐」');
            this.showDate = '立即出餐';
            this.setDateTime(nowTime);
          } else {
            this.showDate = data.mons.value + '月' + data.days.value + '日 , ' + data.hours.value + ':' + data.mins.value;
            this.setDateTime(nowTime.substring(0, 4) + data.mons.value + data.days.value + data.hours.value + data.mins.value + '00');
            console.log('預訂取餐', nowTime.substring(0, 4) + data.mons.value + data.days.value + data.hours.value + data.mins.value);
            this.presentToast('預訂取餐');
          }
          this.changeRef.detectChanges();
        }
      }]
    });
    await picker.present();
  }

  updateDatetime() {
    //alert(''updateDatetime' + '＿cart＿' + this.cart);
    var cart = this.cart;

    if (cart && cart['date']) {
      var day: string = cart['date'];
      var time: string = cart['time'];
    } else {
      var day = moment().format('YYYYMMDD');
      var time = moment().format('HHmmss');
    }
    var nowTime = moment().format('YYYYMMDDHHmmss');
    //alert(''day' + day + 'time' + time + parseInt(nowTime));
    //console.log(this.showDate);
    if (parseInt(moment(day + 'T' + time).format('YYYYMMDDHHmmss')) <= parseInt(nowTime)) {
      this.showDate = '選擇取餐時間';
      this.setDateTime(nowTime);
    } else {
      var updateDay = moment(day + 'T' + time);
      this.showDate = updateDay.format('MM') + '月' + updateDay.format('DD') + '日 ,' + updateDay.format('HH') + ':' + updateDay.format('mm');
      this.setDateTime(day + time);
      console.log('updateDatetime,預訂取餐', day + time);

      this.changeRef.detectChanges();
    }
  }
  formatDate(date: string) {
    //2021 04 27 14 11 28 //moment("2014-02-27T10:00:00");
    var newDate = date.substring(0, 4) + '-' + date.substring(4, 6) + '-' + date.substring(6, 8) + 'T' + date.substring(8, 10) + ':' + date.substring(10, 12) + ':' + date.substring(12);
    return newDate;
  }

  setDateTime(nowDate) {
    console.log('setDateTime', nowDate);
    var dateTime = this.formatDate(nowDate);
    var body: Object = {
      'storeId': this.storeId,
      'orderkey': this.orderkey,
      'identity': this.userId,
      'date': moment(dateTime).format('YYYY-MM-DD'),
      'date_': moment(dateTime).format('YYYY-MM-DD'),
      'time': moment(dateTime).format('HH:mm:ss'),
      'mealStyle': this.mealStyle
    };
    console.log(body);
    if (this.cart) {
      var path = this.url + '/cart/' + this.userId + '/' + this.orderkey;
      var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
      this.fetchURL('patch', path, body)
        .then(res => { }).catch(e => { });
    } else {
      var path = this.url + '/cart';
      var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
      this.fetchURL('post', path, body)
        .then(res => { }).catch(e => { });
    }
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
  //===========================http_client=====================================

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
  //================================================================

}

/*
city;
dist;
 
 
userId;
storeId;
 
 
phone; name; road; taxID;
 
page = 'add';
key: string;
 
constructor(public navCtrl: NavController,
  public toastController: ToastController, public alertController: AlertController,
  private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
  private route: ActivatedRoute, private router: Router,
  public actionSheetController: ActionSheetController, private picker: PickerController
) { }
 
ngOnInit() {
  this.afAuth.authState.subscribe((data) => {
    if (!data) { this.router.navigateByUrl('/login'); console.log('goToLogin'); }
    var addressNumber = data['email'].indexOf('@');
    this.userId = data['email'].substring(0, addressNumber);
    this.storeId = this.userId; console.log(this.userId);
    this.key = this.route.snapshot.paramMap.get('key');
    console.log(Boolean(this.key));
    if (this.key) {
      this.page = 'edit';
      this.getCustList();
    } else { }
  });
}
 
getCustList() {
  var item;
  var cust = this.afDB.database.ref(this.userId + '/custDetail/' + this.key);
  cust.once('value', function (snapshot) {
    item = snapshot.val(); //console.log(item);
  }).then(v => {
    if (item) {
      this.phone = item['phone'];
      this.name = item['name'];
      if (item['address']) {
        this.city = item['address']['city'];
        this.dist = item['address']['dist'];
        this.road = item['address']['road'];
      }
      this.taxID = item['taxID'];
    }
  });
}
 
saveAddress() {
  if (this.phone) {
    if (this.name) {
      if (this.page == 'add') {
        if (!this.taxID) { this.taxID = ""; }
        if (!this.city || !this.dist || !this.road) {
          var key = this.afDB.list(this.userId + '/custDetail').push({
            phone: this.phone,
            name: this.name,
            taxID: this.taxID
          }).key;
        } else {
          var key = this.afDB.list(this.userId + '/custDetail').push({
            phone: this.phone,
            name: this.name,
            address: { city: this.city, dist: this.dist, road: this.road },
            taxID: this.taxID
          }).key;
        }
        this.afDB.list(this.userId + '/custDetail/' + key).set('key', key);
      } else {
        this.afDB.list(this.userId + '/custDetail').update(this.key, {
          phone: this.phone,
          name: this.name,
          address: { city: this.city, dist: this.dist, road: this.road },
          taxID: this.taxID
        });
      }
      this.router.navigateByUrl('/addressList');
    } else {
      this.presentToast('未輸入姓名');
    }
  } else {
    this.presentToast('未輸入電話');
  }
}
 
 
async deleteAddress() {
  const alert = await this.alertController.create({
    header: '確定刪除？',
    buttons: [
      {
        text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
      }, {
        text: '確定', handler: data => {
          this.afDB.list(this.userId + '/custDetail/' + this.key).remove();
          this.router.navigateByUrl('/addressList');
        }
      }
    ]
  });
  await alert.present();
}
 
async chooseCity() {
  var citys = [{ text: '台北市', value: '台北市' }, { text: '新北市', value: '新北市' }, { text: '基隆市', value: '基隆市' }, { text: '桃園市', value: '桃園市' }, { text: '新竹縣', value: '新竹縣' }, { text: '新竹市', value: '新竹市' }, { text: '苗栗縣', value: '苗栗縣' }, { text: '彰化縣', value: '彰化縣' }, { text: '臺中市', value: '臺中市' }, { text: '南投縣', value: '南投縣' }, { text: '雲林縣', value: '雲林縣' }, { text: '嘉義縣', value: '嘉義縣' }, { text: '嘉義市', value: '嘉義市' }, { text: '台南市', value: '台南市' }, { text: '高雄市', value: '高雄市' }, { text: '屏東縣', value: '屏東縣' }, { text: '宜蘭縣', value: '宜蘭縣' }, { text: '花蓮縣', value: '花蓮縣' }, { text: '臺東縣', value: '臺東縣' }, { text: '澎湖縣', value: '澎湖縣' }, { text: '金門縣', value: '金門縣' }, { text: '連江縣', value: '連江縣' }]
  const picker = await this.picker.create({
    columns: [{ name: 'city', options: citys }],
    buttons: [
      {
        text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
      }, {
        text: '確定', handler: data => {
          this.city = data['city'].value;
          this.ngOnInit();
        }
      }]
  });
  await picker.present();
}
 
async chooseDist() {
  var dists;
  switch (this.city) {
    case '台北市': { //dists=['中正區','大同區','中山區','松山區','大安區','萬華區','信義區','士林區','北投區','內湖區','南港區','文山區'];
      dists = [{ text: '中正區', value: '中正區' }, { text: '大同區', value: '大同區' }, { text: '中山區', value: '中山區' }, { text: '松山區', value: '松山區' }, { text: '大安區', value: '大安區' }, { text: '萬華區', value: '萬華區' }, { text: '信義區', value: '信義區' }, { text: '士林區', value: '士林區' }, { text: '北投區', value: '北投區' }, { text: '內湖區', value: '內湖區' }, { text: '南港區', value: '南港區' }, { text: '文山區', value: '文山區' }]; break;
    } case '新北市': { //dists=['板橋區','新莊區','中和區','永和區','土城區','樹林區','三峽區','鶯歌區','三重區','蘆洲區','五股區','泰山區','林口區','八里區','淡水區','三芝區','石門區','金山區','萬里區','汐止區','瑞芳區','貢寮區','平溪區','雙溪區','新店區','深坑區','石碇區','坪林區','烏來區'];
      dists = [{ text: '板橋區', value: '板橋區' }, { text: '新莊區', value: '新莊區' }, { text: '中和區', value: '中和區' }, { text: '永和區', value: '永和區' }, { text: '土城區', value: '土城區' }, { text: '樹林區', value: '樹林區' }, { text: '三峽區', value: '三峽區' }, { text: '鶯歌區', value: '鶯歌區' }, { text: '三重區', value: '三重區' }, { text: '蘆洲區', value: '蘆洲區' }, { text: '五股區', value: '五股區' }, { text: '泰山區', value: '泰山區' }, { text: '林口區', value: '林口區' }, { text: '八里區', value: '八里區' }, { text: '淡水區', value: '淡水區' }, { text: '三芝區', value: '三芝區' }, { text: '石門區', value: '石門區' }, { text: '金山區', value: '金山區' }, { text: '萬里區', value: '萬里區' }, { text: '汐止區', value: '汐止區' }, { text: '瑞芳區', value: '瑞芳區' }, { text: '貢寮區', value: '貢寮區' }, { text: '平溪區', value: '平溪區' }, { text: '雙溪區', value: '雙溪區' }, { text: '新店區', value: '新店區' }, { text: '深坑區', value: '深坑區' }, { text: '石碇區', value: '石碇區' }, { text: '坪林區', value: '坪林區' }, { text: '烏來區', value: '烏來區' }]; break;
    } case '基隆市': { //dists=['仁愛區','中正區','信義區','中山區','安樂區','暖暖區','七堵區'];
      dists = [{ text: '仁愛區', value: '仁愛區' }, { text: '中正區', value: '中正區' }, { text: '信義區', value: '信義區' }, { text: '中山區', value: '中山區' }, { text: '安樂區', value: '安樂區' }, { text: '暖暖區', value: '暖暖區' }, { text: '七堵區', value: '七堵區' }]; break;
    } case '桃園市': { //dists=['桃園區','中壢區','平鎮區','八德區','楊梅區','蘆竹區','大溪區','龍潭區','龜山區','大園區','觀音區','新屋區','復興區'];
      dists = [{ text: '桃園區', value: '桃園區' }, { text: '中壢區', value: '中壢區' }, { text: '平鎮區', value: '平鎮區' }, { text: '八德區', value: '八德區' }, { text: '楊梅區', value: '楊梅區' }, { text: '蘆竹區', value: '蘆竹區' }, { text: '大溪區', value: '大溪區' }, { text: '龍潭區', value: '龍潭區' }, { text: '龜山區', value: '龜山區' }, { text: '大園區', value: '大園區' }, { text: '觀音區', value: '觀音區' }, { text: '新屋區', value: '新屋區' }, { text: '復興區', value: '復興區' }]; break;
    } case '新竹縣': { //dists=['竹北市','竹東鎮','新埔鎮','關西鎮','湖口鄉','新豐鄉','峨眉鄉','寶山鄉','北埔鄉','芎林鄉','橫山鄉','尖石鄉','五峰鄉'];
      dists = [{ text: '竹北市', value: '竹北市' }, { text: '竹東鎮', value: '竹東鎮' }, { text: '新埔鎮', value: '新埔鎮' }, { text: '關西鎮', value: '關西鎮' }, { text: '湖口鄉', value: '湖口鄉' }, { text: '新豐鄉', value: '新豐鄉' }, { text: '峨眉鄉', value: '峨眉鄉' }, { text: '寶山鄉', value: '寶山鄉' }, { text: '北埔鄉', value: '北埔鄉' }, { text: '芎林鄉', value: '芎林鄉' }, { text: '橫山鄉', value: '橫山鄉' }, { text: '尖石鄉', value: '尖石鄉' }, { text: '五峰鄉', value: '五峰鄉' }]; break;
    } case '新竹市': { //dists=['東區','北區','香山區'];
      dists = [{ text: '東區', value: '東區' }, { text: '北區', value: '北區' }, { text: '香山區', value: '香山區' }]; break;
    } case '苗栗縣': { //dists=['苗栗市','頭份市','竹南鎮','後龍鎮','通霄鎮','苑裡鎮','卓蘭鎮','造橋鄉','西湖鄉','頭屋鄉','公館鄉','銅鑼鄉','三義鄉','大湖鄉','獅潭鄉','三灣鄉','南庄鄉','泰安鄉'];
      dists = [{ text: '苗栗市', value: '苗栗市' }, { text: '頭份市', value: '頭份市' }, { text: '竹南鎮', value: '竹南鎮' }, { text: '後龍鎮', value: '後龍鎮' }, { text: '通霄鎮', value: '通霄鎮' }, { text: '苑裡鎮', value: '苑裡鎮' }, { text: '卓蘭鎮', value: '卓蘭鎮' }, { text: '造橋鄉', value: '造橋鄉' }, { text: '西湖鄉', value: '西湖鄉' }, { text: '頭屋鄉', value: '頭屋鄉' }, { text: '公館鄉', value: '公館鄉' }, { text: '銅鑼鄉', value: '銅鑼鄉' }, { text: '三義鄉', value: '三義鄉' }, { text: '大湖鄉', value: '大湖鄉' }, { text: '獅潭鄉', value: '獅潭鄉' }, { text: '三灣鄉', value: '三灣鄉' }, { text: '南庄鄉', value: '南庄鄉' }, { text: '泰安鄉', value: '泰安鄉' }]; break;
    } case '彰化縣': { //dists=['彰化市','員林市','和美鎮','鹿港鎮','溪湖鎮','二林鎮','田中鎮','北斗鎮','花壇鄉','芬園鄉','大村鄉','永靖鄉','伸港鄉','線西鄉','福興鄉','秀水鄉','埔心鄉','埔鹽鄉','大城鄉','芳苑鄉','竹塘鄉','社頭鄉','二水鄉','田尾鄉','埤頭鄉','溪州鄉'];
      dists = [{ text: '彰化市', value: '彰化市' }, { text: '員林市', value: '員林市' }, { text: '和美鎮', value: '和美鎮' }, { text: '鹿港鎮', value: '鹿港鎮' }, { text: '溪湖鎮', value: '溪湖鎮' }, { text: '二林鎮', value: '二林鎮' }, { text: '田中鎮', value: '田中鎮' }, { text: '北斗鎮', value: '北斗鎮' }, { text: '花壇鄉', value: '花壇鄉' }, { text: '芬園鄉', value: '芬園鄉' }, { text: '大村鄉', value: '大村鄉' }, { text: '永靖鄉', value: '永靖鄉' }, { text: '伸港鄉', value: '伸港鄉' }, { text: '線西鄉', value: '線西鄉' }, { text: '福興鄉', value: '福興鄉' }, { text: '秀水鄉', value: '秀水鄉' }, { text: '埔心鄉', value: '埔心鄉' }, { text: '埔鹽鄉', value: '埔鹽鄉' }, { text: '大城鄉', value: '大城鄉' }, { text: '芳苑鄉', value: '芳苑鄉' }, { text: '竹塘鄉', value: '竹塘鄉' }, { text: '社頭鄉', value: '社頭鄉' }, { text: '二水鄉', value: '二水鄉' }, { text: '田尾鄉', value: '田尾鄉' }, { text: '埤頭鄉', value: '埤頭鄉' }, { text: '溪州鄉', value: '溪州鄉' }]; break;
    } case '臺中市': { //dists=['中區','東區','南區','西區','北區','北屯區','西屯區','南屯區','太平區','大里區','霧峰區','烏日區','豐原區','后里區','石岡區','東勢區','新社區','潭子區','大雅區','神岡區','大肚區','沙鹿區','龍井區','梧棲區','清水區','大甲區','外埔區','大安區','和平區'];
      dists = [{ text: '中區', value: '中區' }, { text: '東區', value: '東區' }, { text: '南區', value: '南區' }, { text: '西區', value: '西區' }, { text: '北區', value: '北區' }, { text: '北屯區', value: '北屯區' }, { text: '西屯區', value: '西屯區' }, { text: '南屯區', value: '南屯區' }, { text: '太平區', value: '太平區' }, { text: '大里區', value: '大里區' }, { text: '霧峰區', value: '霧峰區' }, { text: '烏日區', value: '烏日區' }, { text: '豐原區', value: '豐原區' }, { text: '后里區', value: '后里區' }, { text: '石岡區', value: '石岡區' }, { text: '東勢區', value: '東勢區' }, { text: '新社區', value: '新社區' }, { text: '潭子區', value: '潭子區' }, { text: '大雅區', value: '大雅區' }, { text: '神岡區', value: '神岡區' }, { text: '大肚區', value: '大肚區' }, { text: '沙鹿區', value: '沙鹿區' }, { text: '龍井區', value: '龍井區' }, { text: '梧棲區', value: '梧棲區' }, { text: '清水區', value: '清水區' }, { text: '大甲區', value: '大甲區' }, { text: '外埔區', value: '外埔區' }, { text: '大安區', value: '大安區' }, { text: '和平區', value: '和平區' }]; break;
    } case '南投縣': { //dists=['南投市','埔里鎮','草屯鎮','竹山鎮','集集鎮','名間鄉','鹿谷鄉','中寮鄉','魚池鄉','國姓鄉','水里鄉','信義鄉','仁愛鄉'];
      dists = [{ text: '南投市', value: '南投市' }, { text: '埔里鎮', value: '埔里鎮' }, { text: '草屯鎮', value: '草屯鎮' }, { text: '竹山鎮', value: '竹山鎮' }, { text: '集集鎮', value: '集集鎮' }, { text: '名間鄉', value: '名間鄉' }, { text: '鹿谷鄉', value: '鹿谷鄉' }, { text: '中寮鄉', value: '中寮鄉' }, { text: '魚池鄉', value: '魚池鄉' }, { text: '國姓鄉', value: '國姓鄉' }, { text: '水里鄉', value: '水里鄉' }, { text: '信義鄉', value: '信義鄉' }, { text: '仁愛鄉', value: '仁愛鄉' }]; break;
    } case '雲林縣': { //dists=['斗六市','斗南鎮','虎尾鎮','西螺鎮','土庫鎮','北港鎮','林內鄉','古坑鄉','大埤鄉','莿桐鄉','褒忠鄉','二崙鄉','崙背鄉','麥寮鄉','臺西鄉','東勢鄉','元長鄉','四湖鄉','口湖鄉','水林鄉'];
      dists = [{ text: '斗六市', value: '斗六市' }, { text: '斗南鎮', value: '斗南鎮' }, { text: '虎尾鎮', value: '虎尾鎮' }, { text: '西螺鎮', value: '西螺鎮' }, { text: '土庫鎮', value: '土庫鎮' }, { text: '北港鎮', value: '北港鎮' }, { text: '林內鄉', value: '林內鄉' }, { text: '古坑鄉', value: '古坑鄉' }, { text: '大埤鄉', value: '大埤鄉' }, { text: '莿桐鄉', value: '莿桐鄉' }, { text: '褒忠鄉', value: '褒忠鄉' }, { text: '二崙鄉', value: '二崙鄉' }, { text: '崙背鄉', value: '崙背鄉' }, { text: '麥寮鄉', value: '麥寮鄉' }, { text: '臺西鄉', value: '臺西鄉' }, { text: '東勢鄉', value: '東勢鄉' }, { text: '元長鄉', value: '元長鄉' }, { text: '四湖鄉', value: '四湖鄉' }, { text: '口湖鄉', value: '口湖鄉' }, { text: '水林鄉', value: '水林鄉' }]; break;
    } case '嘉義縣': { //dists=['太保市','朴子市','布袋鎮','大林鎮','民雄鄉','溪口鄉','新港鄉','六腳鄉','東石鄉','義竹鄉','鹿草鄉','水上鄉','中埔鄉','竹崎鄉','梅山鄉','番路鄉','大埔鄉','阿里山鄉'];
      dists = [{ text: '太保市', value: '太保市' }, { text: '朴子市', value: '朴子市' }, { text: '布袋鎮', value: '布袋鎮' }, { text: '大林鎮', value: '大林鎮' }, { text: '民雄鄉', value: '民雄鄉' }, { text: '溪口鄉', value: '溪口鄉' }, { text: '新港鄉', value: '新港鄉' }, { text: '六腳鄉', value: '六腳鄉' }, { text: '東石鄉', value: '東石鄉' }, { text: '義竹鄉', value: '義竹鄉' }, { text: '鹿草鄉', value: '鹿草鄉' }, { text: '水上鄉', value: '水上鄉' }, { text: '中埔鄉', value: '中埔鄉' }, { text: '竹崎鄉', value: '竹崎鄉' }, { text: '梅山鄉', value: '梅山鄉' }, { text: '番路鄉', value: '番路鄉' }, { text: '大埔鄉', value: '大埔鄉' }, { text: '阿里山鄉', value: '阿里山鄉' }]; break;
    } case '嘉義市': { //dists=['東區','西區'];
      dists = [{ text: '東區', value: '東區' }, { text: '西區', value: '西區' }]; break;
    } case '台南市': { //dists=['中西區','東區','南區','北區','安平區','安南區','永康區','歸仁區','新化區','左鎮區','玉井區','楠西區','南化區','仁德區','關廟區','龍崎區','官田區','麻豆區','佳里區','西港區','七股區','將軍區','學甲區','北門區','新營區','後壁區','白河區','東山區','六甲區','下營區','柳營區','鹽水區','善化區','大內區','山上區','新市區','安定區'];
      dists = [{ text: '中西區', value: '中西區' }, { text: '東區', value: '東區' }, { text: '南區', value: '南區' }, { text: '北區', value: '北區' }, { text: '安平區', value: '安平區' }, { text: '安南區', value: '安南區' }, { text: '永康區', value: '永康區' }, { text: '歸仁區', value: '歸仁區' }, { text: '新化區', value: '新化區' }, { text: '左鎮區', value: '左鎮區' }, { text: '玉井區', value: '玉井區' }, { text: '楠西區', value: '楠西區' }, { text: '南化區', value: '南化區' }, { text: '仁德區', value: '仁德區' }, { text: '關廟區', value: '關廟區' }, { text: '龍崎區', value: '龍崎區' }, { text: '官田區', value: '官田區' }, { text: '麻豆區', value: '麻豆區' }, { text: '佳里區', value: '佳里區' }, { text: '西港區', value: '西港區' }, { text: '七股區', value: '七股區' }, { text: '將軍區', value: '將軍區' }, { text: '學甲區', value: '學甲區' }, { text: '北門區', value: '北門區' }, { text: '新營區', value: '新營區' }, { text: '後壁區', value: '後壁區' }, { text: '白河區', value: '白河區' }, { text: '東山區', value: '東山區' }, { text: '六甲區', value: '六甲區' }, { text: '下營區', value: '下營區' }, { text: '柳營區', value: '柳營區' }, { text: '鹽水區', value: '鹽水區' }, { text: '善化區', value: '善化區' }, { text: '大內區', value: '大內區' }, { text: '山上區', value: '山上區' }, { text: '新市區', value: '新市區' }, { text: '安定區', value: '安定區' }]; break;
    } case '高雄市': { //dists=['楠梓區','左營區','鼓山區','三民區','鹽埕區','前金區','新興區','苓雅區','前鎮區','旗津區','小港區','鳳山區','大寮區','鳥松區','林園區','仁武區','大樹區','大社區','岡山區','路竹區','橋頭區','梓官區','彌陀區','永安區','燕巢區','田寮區','阿蓮區','茄萣區','湖內區','旗山區','美濃區','內門區','杉林區','甲仙區','六龜區','茂林區','桃源區','那瑪夏區'];
      dists = [{ text: '楠梓區', value: '楠梓區' }, { text: '左營區', value: '左營區' }, { text: '鼓山區', value: '鼓山區' }, { text: '三民區', value: '三民區' }, { text: '鹽埕區', value: '鹽埕區' }, { text: '前金區', value: '前金區' }, { text: '新興區', value: '新興區' }, { text: '苓雅區', value: '苓雅區' }, { text: '前鎮區', value: '前鎮區' }, { text: '旗津區', value: '旗津區' }, { text: '小港區', value: '小港區' }, { text: '鳳山區', value: '鳳山區' }, { text: '大寮區', value: '大寮區' }, { text: '鳥松區', value: '鳥松區' }, { text: '林園區', value: '林園區' }, { text: '仁武區', value: '仁武區' }, { text: '大樹區', value: '大樹區' }, { text: '大社區', value: '大社區' }, { text: '岡山區', value: '岡山區' }, { text: '路竹區', value: '路竹區' }, { text: '橋頭區', value: '橋頭區' }, { text: '梓官區', value: '梓官區' }, { text: '彌陀區', value: '彌陀區' }, { text: '永安區', value: '永安區' }, { text: '燕巢區', value: '燕巢區' }, { text: '田寮區', value: '田寮區' }, { text: '阿蓮區', value: '阿蓮區' }, { text: '茄萣區', value: '茄萣區' }, { text: '湖內區', value: '湖內區' }, { text: '旗山區', value: '旗山區' }, { text: '美濃區', value: '美濃區' }, { text: '內門區', value: '內門區' }, { text: '杉林區', value: '杉林區' }, { text: '甲仙區', value: '甲仙區' }, { text: '六龜區', value: '六龜區' }, { text: '茂林區', value: '茂林區' }, { text: '桃源區', value: '桃源區' }, { text: '那瑪夏區', value: '那瑪夏區' }]; break;
    } case '屏東縣': { //dists=['屏東市','潮州鎮','東港鎮','恆春鎮','萬丹鄉','長治鄉','麟洛鄉','九如鄉','里港鄉','鹽埔鄉','高樹鄉','萬巒鄉','內埔鄉','竹田鄉','新埤鄉','枋寮鄉','新園鄉','崁頂鄉','林邊鄉','南州鄉','佳冬鄉','琉球鄉','車城鄉','滿州鄉','枋山鄉','霧臺鄉','瑪家鄉','泰武鄉','來義鄉','春日鄉','獅子鄉','牡丹鄉','三地門鄉'];
      dists = [{ text: '屏東市', value: '屏東市' }, { text: '潮州鎮', value: '潮州鎮' }, { text: '東港鎮', value: '東港鎮' }, { text: '恆春鎮', value: '恆春鎮' }, { text: '萬丹鄉', value: '萬丹鄉' }, { text: '長治鄉', value: '長治鄉' }, { text: '麟洛鄉', value: '麟洛鄉' }, { text: '九如鄉', value: '九如鄉' }, { text: '里港鄉', value: '里港鄉' }, { text: '鹽埔鄉', value: '鹽埔鄉' }, { text: '高樹鄉', value: '高樹鄉' }, { text: '萬巒鄉', value: '萬巒鄉' }, { text: '內埔鄉', value: '內埔鄉' }, { text: '竹田鄉', value: '竹田鄉' }, { text: '新埤鄉', value: '新埤鄉' }, { text: '枋寮鄉', value: '枋寮鄉' }, { text: '新園鄉', value: '新園鄉' }, { text: '崁頂鄉', value: '崁頂鄉' }, { text: '林邊鄉', value: '林邊鄉' }, { text: '南州鄉', value: '南州鄉' }, { text: '佳冬鄉', value: '佳冬鄉' }, { text: '琉球鄉', value: '琉球鄉' }, { text: '車城鄉', value: '車城鄉' }, { text: '滿州鄉', value: '滿州鄉' }, { text: '枋山鄉', value: '枋山鄉' }, { text: '霧臺鄉', value: '霧臺鄉' }, { text: '瑪家鄉', value: '瑪家鄉' }, { text: '泰武鄉', value: '泰武鄉' }, { text: '來義鄉', value: '來義鄉' }, { text: '春日鄉', value: '春日鄉' }, { text: '獅子鄉', value: '獅子鄉' }, { text: '牡丹鄉', value: '牡丹鄉' }, { text: '三地門鄉', value: '三地門鄉' }]; break;
    } case '宜蘭縣': { //dists=['宜蘭市','頭城鎮','羅東鎮','蘇澳鎮','礁溪鄉','壯圍鄉','員山鄉','冬山鄉','五結鄉','三星鄉','大同鄉','南澳鄉'];
      dists = [{ text: '宜蘭市', value: '宜蘭市' }, { text: '頭城鎮', value: '頭城鎮' }, { text: '羅東鎮', value: '羅東鎮' }, { text: '蘇澳鎮', value: '蘇澳鎮' }, { text: '礁溪鄉', value: '礁溪鄉' }, { text: '壯圍鄉', value: '壯圍鄉' }, { text: '員山鄉', value: '員山鄉' }, { text: '冬山鄉', value: '冬山鄉' }, { text: '五結鄉', value: '五結鄉' }, { text: '三星鄉', value: '三星鄉' }, { text: '大同鄉', value: '大同鄉' }, { text: '南澳鄉', value: '南澳鄉' }]; break;
    } case '花蓮縣': { //dists=['花蓮市','鳳林鎮','玉里鎮','新城鄉','吉安鄉','壽豐鄉','光復鄉','豐濱鄉','瑞穗鄉','富里鄉','秀林鄉','萬榮鄉','卓溪鄉'];
      dists = [{ text: '花蓮市', value: '花蓮市' }, { text: '鳳林鎮', value: '鳳林鎮' }, { text: '玉里鎮', value: '玉里鎮' }, { text: '新城鄉', value: '新城鄉' }, { text: '吉安鄉', value: '吉安鄉' }, { text: '壽豐鄉', value: '壽豐鄉' }, { text: '光復鄉', value: '光復鄉' }, { text: '豐濱鄉', value: '豐濱鄉' }, { text: '瑞穗鄉', value: '瑞穗鄉' }, { text: '富里鄉', value: '富里鄉' }, { text: '秀林鄉', value: '秀林鄉' }, { text: '萬榮鄉', value: '萬榮鄉' }, { text: '卓溪鄉', value: '卓溪鄉' }]; break;
    } case '臺東縣': { //dists=['臺東市','成功鎮','關山鎮','長濱鄉','池上鄉','東河鄉','鹿野鄉','卑南鄉','大武鄉','綠島鄉','太麻里鄉','海端鄉','延平鄉','金峰鄉','達仁鄉','蘭嶼鄉'];
      dists = [{ text: '臺東市', value: '臺東市' }, { text: '成功鎮', value: '成功鎮' }, { text: '關山鎮', value: '關山鎮' }, { text: '長濱鄉', value: '長濱鄉' }, { text: '池上鄉', value: '池上鄉' }, { text: '東河鄉', value: '東河鄉' }, { text: '鹿野鄉', value: '鹿野鄉' }, { text: '卑南鄉', value: '卑南鄉' }, { text: '大武鄉', value: '大武鄉' }, { text: '綠島鄉', value: '綠島鄉' }, { text: '太麻里鄉', value: '太麻里鄉' }, { text: '海端鄉', value: '海端鄉' }, { text: '延平鄉', value: '延平鄉' }, { text: '金峰鄉', value: '金峰鄉' }, { text: '達仁鄉', value: '達仁鄉' }, { text: '蘭嶼鄉', value: '蘭嶼鄉' }]; break;
    } case '澎湖縣': { //dists=['馬公市','湖西鄉','白沙鄉','西嶼鄉','望安鄉','七美鄉'];
      dists = [{ text: '馬公市', value: '馬公市' }, { text: '湖西鄉', value: '湖西鄉' }, { text: '白沙鄉', value: '白沙鄉' }, { text: '西嶼鄉', value: '西嶼鄉' }, { text: '望安鄉', value: '望安鄉' }, { text: '七美鄉', value: '七美鄉' }]; break;
    } case '金門縣': { //dists=['金城鎮','金湖鎮','金沙鎮','金寧鄉','烈嶼鄉','烏坵鄉'];
      dists = [{ text: '金城鎮', value: '金城鎮' }, { text: '金湖鎮', value: '金湖鎮' }, { text: '金沙鎮', value: '金沙鎮' }, { text: '金寧鄉', value: '金寧鄉' }, { text: '烈嶼鄉', value: '烈嶼鄉' }, { text: '烏坵鄉', value: '烏坵鄉' }]; break;
    } case '連江縣': { //dists=['南竿鄉','北竿鄉','莒光鄉','東引鄉'];
      dists = [{ text: '南竿鄉', value: '南竿鄉' }, { text: '北竿鄉', value: '北竿鄉' }, { text: '莒光鄉', value: '莒光鄉' }, { text: '東引鄉', value: '東引鄉' }]; break;
    }
    default: { console.log('其他縣市'); break; }
  }
  const picker = await this.picker.create({
    columns: [{ name: 'dist', options: dists }],
    buttons: [
      {
        text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
      }, {
        text: '確定', handler: data => {
          this.dist = data['dist'].value; console.log(this.dist);
          this.ngOnInit();
        }
      }]
  });
  await picker.present();
}
 
ionViewWillLeave() {
  this.key = '';
  console.log(Boolean(this.key));
  this.page = 'add';
  this.phone = '';
  this.name = '';
  this.city = '';
  this.dist = '';
  this.road = '';
  this.taxID = '';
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
}*/
