import { environment } from '../../environments/environment';
import { Component, OnInit, ViewChild } from '@angular/core';
import { Observable } from 'rxjs/Observable';

import { NavController } from '@ionic/angular';
import { Data, Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { NavigationEnd } from '@angular/router';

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
import 'rxjs/add/observable/interval';
import 'rxjs/add/operator/mergeMapTo';
import 'rxjs/add/operator/map';

import { format, resolve } from 'url';
import { rejects } from 'assert';
import { ChangeDetectorRef } from '@angular/core'


import { ImagePicker } from '@ionic-native/image-picker/ngx';
import { Crop } from '@ionic-native/crop/ngx';
import { File } from '@ionic-native/file/ngx';

import * as ClipboardJS from 'clipboard/dist/clipboard.min.js';
import { InAppBrowser } from '@ionic-native/in-app-browser/ngx';
import { BLE } from '@ionic-native/ble/ngx';
import { TextEncoder, TextDecoder } from 'text-encoding';
import { BluetoothService } from '../bluetooth.service';

import { Push, PushObject, PushOptions } from '@ionic-native/push/ngx';

@Component({
  selector: 'app-print-setting',
  templateUrl: './print-setting.page.html',
  styleUrls: ['./print-setting.page.scss'],
})
export class PrintSettingPage implements OnInit {

  constructor(
    public alertController: AlertController, public toastController: ToastController,
    public navCtrl: NavController, private router: Router, private route: ActivatedRoute,
    public actionSheetController: ActionSheetController, private picker: PickerController,
    private navStorage: NativeStorage, private push: Push,
    private http: HTTP, private httpClient: HttpClient, public loading: LoadingController,
    private changeRef: ChangeDetectorRef// this.changeRef.detectChanges();
    , private imagePicker: ImagePicker, private crop: Crop, private file: File
    , private iab: InAppBrowser, private ble: BLE, private BTService: BluetoothService
  ) { }
  //==========================
  url = environment.apiUrl;
  userId;
  storeId;
  status;
  identity;
  pageName;
  pageType;
  //==========================

  print;
  isAuto;
  order;
  itemList;
  //==========================

  ngOnInit() {
    this.storeId = 'x01f5l4t';//'store111';//'x01f5l4t';//'xinyitogo';
    this.userId = 'x01f5l4t';
    this.identity = 'store';
    this.navStorage.getItem('print').then(print => {
      this.print = print;
    }).catch(error => { // console.log('error', error, typeof (error), Boolean(error));
      var path = this.url + '/printArea/' + this.storeId;
      this.fetchURL('get', path, {})
        .then(res => {
          console.log(res);
          var item = res[0];
          if (res) {
            for (const key in res) {

            }
          }
        })
    })
    this.initData();
  }
  initData() {
    if (this.print['isAuto']) {
      this.isAuto = 'autoPrint';
    } else {
      this.isAuto = 'manualPrint';
    }
    this.order = {
      testtest: {
        orderKey: 'testtest',
        itemKey: 'testtest',
        numberPlate: 888,
        mealStyle: '外送',
        date: '2023-03-23',
        time: '17:00:00',
        name: '快速點餐',
        phone: '0900000000',
        city: '台北市',
        dist: '信義區',
        road: '信義路五段7號',
        custRemark: '101購物中心 打電話',
        orderRemarks: '需要收據',
        pament: '現金',
        shopName: '快速點餐餐餐',
        subtotal: 8888
      }
    };

    this.itemList = {
      testtest: {//orderKey
        test1: {
          itemKey: 'testtest',
          className: '特調飲品',
          prodName: '一二三四五六七八九十一二',
          specName: '半糖_微冰_加波霸',
          price: 60,
          quan: 2
        },
        test11: {
          itemKey: 'testtest',
          className: '特調飲品',
          prodName: '一二三四五六七八九十一二三四五六七八九一二三四五六七八九十一二三四五六七八九',
          specName: '半糖_微冰_加波霸',
          price: 60,
          quan: 1
        },
        test2: {
          itemKey: 'testtest',
          className: '熱燙燙',
          prodName: '黃金魚丸湯',
          specName: '加胡椒',
          price: 40,
          quan: 1,
          itemRemark: '不要香菜'
        },
        test3: {
          itemKey: 'testtest',
          className: '熱燙燙',
          prodName: '一二三四五六七八九十一二三四五六七八九',
          specName: '一二三四五六七八九十一二三四五六七八九一二三四五六七八九十一二三四五六七八九',
          price: 50,
          quan: 1,
          itemRemark: '不要油蔥'
        }
      },
      testtest2: {
        test22: {
          itemKey: 'testtest2',
          className: '特調飲品',
          prodName: '鮮奶茶',
          specName: '半糖_微冰',
          price: 60,
          quan: 1
        },
      }
    }

  }
  goBack() {
    this.navCtrl.back();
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
  fetchURL(method: string, path: string, body: Object) {
    var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
    var option = { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) };
    var proxy = '';//'https://cors-anywhere.herokuapp.com/';
    if (method == 'get') {
      return new Promise<Object>((resolve, reject) => {
        this.httpClient.get(proxy + path)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
        // this.http.get(path, {}, headers).then(res => { resolve(res.data); })
      });
    } else if (method == 'post') {
      return new Promise<Object>((resolve, reject) => {
        this.httpClient.post(proxy + path, body, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
        // this.http.post(path, body, headers).then(res => { resolve(res.data); })
      });
    } else if (method == 'patch') {
      return new Promise<Object>((resolve, reject) => {
        this.httpClient.patch(proxy + path, body, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
        // this.http.patch(path, body, headers).then(res => { resolve(res.data); })
      });
    } else if (method == 'delete') {
      return new Promise<Object>((resolve, reject) => {
        this.httpClient.delete(proxy + path, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
        // this.http.delete(path, {}, headers).then(res => { resolve(res.data); })
      });
    } else { alert('method不屬於其中'); }
  }
}