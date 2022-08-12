import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { NavController } from '@ionic/angular';

import { AngularFireAuth } from 'angularfire2/auth';
import { AngularFireDatabase } from '@angular/fire/database';
import { AngularFireStorage } from '@angular/fire/storage';

import { ActionSheetController } from '@ionic/angular';
import { AlertController } from '@ionic/angular';
import { ToastController } from '@ionic/angular';
import { LoadingController } from '@ionic/angular';

import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

import * as moment from 'moment';

import { NativeStorage } from '@ionic-native/native-storage/ngx';
import { HTTP } from '@ionic-native/http/ngx';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';

import 'rxjs/add/operator/map'
import { stringify } from 'querystring';
import { Platform } from '@ionic/angular';
import { ChangeDetectorRef } from '@angular/core';


@Component({
  selector: 'app-edit-spec',
  templateUrl: './edit-spec.page.html',
  styleUrls: ['./edit-spec.page.scss'],
})
export class EditSpecPage implements OnInit {

  constructor(public navCtrl: NavController,
    public toastController: ToastController, public alertController: AlertController,
    private route: ActivatedRoute, private router: Router,
    public actionSheetController: ActionSheetController, public loadingController: LoadingController,
    private navStorage: NativeStorage, private http: HTTP, private httpClient: HttpClient
    , private afDB: AngularFireDatabase, public afAuth: AngularFireAuth, private afStorage: AngularFireStorage,
    private platform: Platform, private changeRef: ChangeDetectorRef// this.changeRef.detectChanges();

  ) { }
  ngOnInit() { }

  objectValues = Object.values;
  objectKeys = Object.keys;

  orderByTime(prop: string) {//  console.log(prop);
    var spec = Object.values(prop).sort(function (one, two) {
      return one['createTime'] > two['createTime'] ? 1 : -1;
    });
    return spec;
  }

  storeId;
  status;
  identity;
  className;
  prodName;
  speClass;

  specifyList = {};
  bag = {};
  DB_bag = {};
  url = 'http://www.freeshops.co:3000';

  specType;
  required;
  optional;
  addSpeCard;
  ionViewWillEnter() {
    this.platform.ready().then(() => {
      this.navStorage.getItem('editSpec').then(
        data => {
          this.storeId = data['nowUser'];
          this.prodName = data['prodName'];
          this.speClass = data['speClass'];
          this.initData();
        }, error => {
          console.log(error);
          /* this.storeId = 'store111';//x01f5l4t
          this.initData();
          //    */this.router.navigateByUrl('/login'); console.log('goToLogin');
        });
      console.log('platform_ready');
    });
    console.log('ionViewWillEnter');
  }
  initData() {
    this.fetchURL('get', this.url + '/specifyList/' + this.storeId, {})
      .then(res => {
        //console.log('specifyList', res);
        //0: {specName: "a1", createTime: "2021-04-20T06:45:17.000Z", price: 100, stopSelling: 0}
        //1: {specName: "a2", createTime: "2021-04-20T06:45:17.000Z", price: 200, stopSelling: 0}
        Object.values(res).forEach(spec => {
          this.specifyList[spec['specName']] = spec;
        });
      }).catch(e => { console.log('httpClient_error', e); });


    this.fetchURL('post', this.url + '/prod_speClass/getList/' + this.storeId, { prodName: this.prodName })
      .then(res => {
        //console.log('prod_speClass', res);
        //0: {specName: "a1", speClass: "aa11"}
        for (const key in res) {
          const item = res[key];
          if (this.speClass == item['speClass']) {
            this.DB_bag[item['specName']] = item;
            this.bag[item['specName']] = item;
          }
          //console.log(this.DB_bag, this.bag);
        }
      }).catch(e => { console.log('httpClient_error', e); });
  }

  add_speClass(body) {
    return new Promise<void>((resolve, rejects) => {
      var path = this.url + '/prod_speClass';
      this.fetchURL('post', path, body)
        .then(res => {
          resolve();
        }).catch(e => { console.log('httpClient_error', e); });
    });
  }

  //=================================================================
  presentAddSpeCard() {
    if (this.addSpeCard) {
      this.addSpeCard = false;
      this.speClass = '';
      console.log('關閉SpeCard');
    } else {
      this.addSpeCard = true;
      console.log('打開SpeCard');
    }
  }

  newSpecName: string;
  newSpecPrice: number;
  focusNewSpec() {
    const newSpec = document.getElementById("newSpec");
    const newPrice = document.getElementById("newPrice");
    newSpec.addEventListener("keypress", function (event) {
      // If the user presses the "Enter" key on the keyboard
      if (event.key === "Enter") {
        // Cancel the default action, if needed
        event.preventDefault();
        newPrice.focus();
      } else if (event.key === "return") {
        event.preventDefault();
        newPrice.focus();
      } else {
        console.log(event);
      }
    });
  }

  blurNewPrice() {
    var createTime = moment().format('YYYY-MM-DDTHH:mm:ss');
    console.log(this.newSpecName, this.newSpecPrice);
    if (this.newSpecName) {
      if (!this.newSpecPrice) {// if (this.speClass == '價格') { this.newSpecPrice = 1 } else {
        this.newSpecPrice = 0;//}
      }

      var path = this.url + '/specifyList';
      var newSpec = {};
      newSpec = {
        'storeId': this.storeId,
        'specName': this.newSpecName,
        'price': this.newSpecPrice
      };
      this.specifyList[this.newSpecName] = newSpec;
      this.specifyList[this.newSpecName]['createTime'] = createTime;
      this.specifyList[this.newSpecName]['stopSelling'] = 0;
      // }
      this.fetchURL('post', path, newSpec)
        .then(res => {
          this.newSpecName = undefined;
          this.newSpecPrice = undefined;
          //console.log(path, res);
        }).catch(e => {
          console.log('httpClient_error', e);
          
        });
    } else {
      this.presentToast('請輸入規格名稱');
      const newSpec = document.getElementById("newSpec");
      newSpec.focus();
    }

  }
  oldSpecName;
  oldSpecPrice;
  focusOldName(oldSpec) {
    console.log(oldSpec);
    this.oldSpecName = oldSpec['specName'];
  }
  focusOldPrice(oldSpec) {
    console.log(oldSpec);
    this.oldSpecName = oldSpec['specName'];
    this.oldSpecPrice = oldSpec['price'];
  }
  blurOldSpec(spec) {
    console.log(spec, Boolean(spec), spec['specName'], Boolean(spec['specName']))
    if (spec['specName'] == this.oldSpecName) {
    } else {
      var specName = this.oldSpecName;
      if (spec) {
        // this.specifyList[specName]['price'] = spec['price'];
        var path = this.url + '/specifyList/patchName/' + this.storeId;
        var body: Object = {
          'specName': spec['specName']
          , 'oldName': this.oldSpecName
        }
        this.fetchURL('post', path, body)
          .then(res => {
            console.log(this.specifyList);
            this.specifyList[spec['specName']] = this.specifyList[this.oldSpecName];
            delete this.specifyList[this.oldSpecName];
            //console.log(path, res);
            
          }).catch(e => { console.log('httpClient_error', e); });
      } else {
        // =this.oldSpecName
      }
    }

  }

  blurOldPrice(spec) {
    if (spec['price'] == this.oldSpecPrice) {
    } else {
      var specName = this.oldSpecName;
      this.specifyList[specName]['price'] = spec['price'];
      var path = this.url + '/specifyList/patchSpec/' + this.storeId;// + '/' + specName;
      var body: Object = {
        'specName': specName
        , 'price': parseInt(spec['price'])
      }
      this.fetchURL('post', path, body)
        .then(res => {
          this.oldSpecName = undefined;
          this.oldSpecPrice = undefined;
          //console.log(path, res);
          
        }).catch(e => { console.log('httpClient_error', e); });
    }
  }

  //======================================================================================
  async addSpec(itemSpeClass) {
    console.log(itemSpeClass, this.prodName);
    if (this.prodName) {
      const alert = await this.alertController.create({
        header: '新增細項',
        subHeader: '請勿使用「/ . % #」，可能造成未知的錯誤',
        inputs: [
          { name: 'specName', type: 'text', placeholder: '大杯' },
          { name: 'price', type: 'tel', placeholder: '價格' },
        ],
        buttons: [
          {
            text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { /*console.log('Confirm Cancel'); */ }
          }, {
            text: '確定', handler: data => {
              if (data.specName) {
                var createTime = moment().format('YYYY-MM-DDTHH:mm:ss');
                if (!data.price) { if (itemSpeClass == '規格') { data.price = 1 } else { data.price = 0; } }

                var path = this.url + '/specifyList';
                var newSpec = {};
                newSpec = {
                  'storeId': this.storeId,
                  'specName': data.specName,
                  'price': parseInt(data.price)
                };
                this.specifyList[data.specName] = newSpec;
                this.specifyList[data.specName]['createTime'] = createTime;

                this.fetchURL('post', path, newSpec)
                  .then(res => {
                    //console.log(path, res);
                    
                  }).catch(e => { console.log('httpClient_error', e); });
              } else {
                this.presentToast('請輸入規格名稱');
              }
            }
          }
        ]
      });
      await alert.present();
    } else {
      this.presentToast('輸入品名');
    }
  }

  async editSpec(oldSpec: Object) {
    //console.log(oldSpec);
    var specName = oldSpec['specName'];
    var spec;
    if (oldSpec.hasOwnProperty('speClass')) {
      spec = this.specifyList[specName];
    } else {
      spec = oldSpec;
    }
    //console.log('spec', spec);
    const alert = await this.alertController.create({
      header: specName + ' $' + spec['price'],
      // inputs: [
      //   { name: 'price', type: 'tel', placeholder: '價格', value: spec['price'] }
      // ],
      buttons: [
        {
          text: '售完/開賣', handler: data => {
            //console.log('spec', spec);
            if (spec['stopSelling'] == 0) { spec['stopSelling'] = 1; } else { spec['stopSelling'] = 0; }

            this.specifyList[specName]['stopSelling'] = spec['stopSelling'];
            this.specifyList[specName]['stopSelling'] = spec['stopSelling'];
            var path = this.url + '/specifyList/patchSpec/' + this.storeId;// + '/' + specName;
            var body: Object = {
              'stopSelling': spec['stopSelling']
              , 'specName': specName
            }
            this.fetchURL('post', path, body)
              .then(res => {
                console.log(path, res);
                // 
              }).catch(e => { console.log('httpClient_error', e); });
          }
        }, {
          text: '刪除', handler: data => {
            //console.log(spec);
            this.deleteSpec(spec);
          }
        }, { text: '取消', role: 'cancel', handler: () => { console.log('Cancel', oldSpec); } }
      ]
    });
    await alert.present();
  }

  async deleteSpec(oldSpec: Object) {
    const alert = await this.alertController.create({
      header: '確定刪除' + oldSpec['specName'] + '？',
      subHeader: '可能影響前面已加此規格產品',
      buttons: [
        { text: '取消', role: 'cancel', handler: () => { console.log('Cancel', oldSpec); } },
        {
          text: '刪除', handler: data => {
            console.log(oldSpec);

            console.log(path, this.specifyList, Object.values(this.specifyList).length);
            if (Object.values(this.specifyList).length && Object.values(this.specifyList).length > 1) {
              delete this.specifyList[oldSpec['specName']];
              var path = this.url + '/specifyList/deleteSpec/' + this.storeId;
              this.fetchURL('post', path, {
                specName: oldSpec['specName']
              }).then(res => {
                console.log(path, res);
                
              }).catch(e => { console.log('httpClient_error', e); });

            } else { this.presentToast('至少保留一組細項'); }


          }
        }
      ]
    });
    await alert.present();
  }

  //=================================================================

  //=================================================================
  selectSpecType(specType) { }
  /*
      console.log(specType, this.required, this.optional);
      if (specType == 'required') {
        if (this.required) { this.optional = false; this.specType = '必選'; }
      } else {
        if (this.optional) { this.required = false; this.specType = '選填'; }
      }
    }*/

  addToClass(itemSpec) {
    if (this.bag[itemSpec.specName]) {
      delete this.bag[itemSpec.specName];
    } else {
      this.bag[itemSpec.specName] = {
        specName: itemSpec.specName,
        speClass: this.speClass
      };
    }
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

  goBack() {
    this.navCtrl.goBack();//this.router.navigateByUrl('/addNewSpec/' + this.className + '/' + this.prodName);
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
  //======================================================================================

}
