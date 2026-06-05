import { environment } from '../../environments/environment';
import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { NavController } from '@ionic/angular';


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
import { EditSpecPageModule } from './edit-spec.module';
import { E } from '@angular/core/src/render3';


@Component({
  selector: 'app-edit-spec',
  templateUrl: './edit-spec.page.html',
  styleUrls: ['./edit-spec.page.scss'],
})
export class EditSpecPage implements OnInit {

  constructor(public navCtrl: NavController,
    public toastController: ToastController, public alertController: AlertController, public loading: LoadingController,
    private route: ActivatedRoute, private router: Router,
    public actionSheetController: ActionSheetController, public loadingController: LoadingController,
    private navStorage: NativeStorage, private http: HTTP, private httpClient: HttpClient
    , private platform: Platform, private changeRef: ChangeDetectorRef// this.changeRef.detectChanges();

  ) { }
  ngOnInit() { }

  objectValues = Object.values;
  objectKeys = Object.keys;

  orderByTime(prop) {//  console.log(prop);
    var spec = Object.values(prop).sort(function (one, two) {
      if (one['slot'] == two['slot']) {
        if (one['createTime'] == two['createTime']) {
          return one['price'] > two['price'] ? 1 : -1;
        }
        return one['createTime'] > two['createTime'] ? 1 : -1;
      }
      return parseInt(one['slot']) > parseInt(two['slot']) ? 1 : -1;
    });
    return spec;
  }

  storeId: string;
  status: any;
  identity: any;
  className: any;
  prodName: string;
  speClass: string;
  prodId: string;

  specifyList = {};
  bag = {};
  DB_bag = {};
  url = environment.apiUrl;

  specType: any;
  required: any;
  optional: any;
  addSpeCard: boolean;
  ionViewWillEnter() {
    this.platform.ready().then(() => {
      this.navStorage.getItem('editSpec').then(
        data => {
          this.storeId = data['storeId'];
          this.prodName = data['prodName'];
          this.speClass = data['speClass'];
          this.prodId = data['prodId'];
          this.initData();
          // console.log(' this.speClass', this.speClass);
        }, error => {
      /*     console.log(error);
      this.storeId = 'store111';//x01f5l4t
          this.prodName = '檸檬系列';
          this.speClass = '溫度';
          this.prodId = '2107';
          this.initData();
          //            */this.router.navigateByUrl('/login'); console.log('goToLogin');
        });
      console.log('platform_ready');
    });
    console.log('ionViewWillEnter');
  }
  // ionViewWillLeave(){}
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
            item['isChecked'] = true;
            this.DB_bag[item['specName']] = item;
            this.bag[item['specName']] = item;
          }
        }//console.log('DB_bag', this.DB_bag, 'bag', this.bag);
      }).catch(e => { console.log('httpClient_error', e); });
  }

  add_speClass(body: any) {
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
      // this.speClass = '';
      console.log('關閉SpeCard');
    } else {
      this.addSpeCard = true;
      console.log('打開SpeCard');
    }
  }

  newSpecName: string;
  newSpecPrice: number;
  focusNewPrice() {
    this.showNext = false;
    this.showKeyboard = true;
  }
  focusNewSpec() {
    this.showNext = true;
    this.showKeyboard = true;
    const newSpec = document.getElementById("newSpec");
    newSpec.scrollIntoView();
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
  blurTofocus() {
    const newPrice = document.getElementById("newPrice");
    newPrice.focus();
  }
  showNext = false;
  blurNewSpec() {
    if (this.newSpecName) {
      this.presentToast('請輸入價格');
      this.blurTofocus();
    } else {
      this.showKeyboard = false;
      this.showNext = false;
    }   // this.showKeyboard = false;
    //   const newSpec = document.getElementById("newSpec");
    // const newPrice = document.getElementById("newPrice");
    // newPrice.focus();
    //   console.log('newSpec', newSpec);
    //   console.log('newPrice', newPrice);
  }
  blurNewPrice() {
    this.showKeyboard = false;
    var createTime = moment().format('YYYY-MM-DDTHH:mm:ss');
    // console.log(this.newSpecName, this.newSpecPrice);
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
  oldSpecName: string | number;
  oldSpecPrice: any;
  focusOldName(oldSpec, id) {
    console.log(oldSpec); this.showKeyboard = true;
    let oldSpecId = document.getElementById('oldSpec' + id);
    //console.log(oldSpecId);
    oldSpecId.scrollIntoView();
    this.oldSpecName = oldSpec['specName'];
  }
  focusOldPrice(oldSpec) {
    console.log(oldSpec); this.showKeyboard = true;
    //newSpec.scrollIntoView();
    this.oldSpecName = oldSpec['specName'];
    this.oldSpecPrice = oldSpec['price'];
  }
  blurOldSpec(spec) {
    this.showKeyboard = false;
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
            // console.log(this.specifyList);
            this.specifyList[spec['specName']] = this.specifyList[this.oldSpecName];
            delete this.specifyList[this.oldSpecName];
            //console.log(path, res);

          }).catch(e => {
            this.presentToast('相同規格已存在');
            console.log('httpClient_error', e);
          });
      } else {
        // =this.oldSpecName
      }
    }

  }

  blurOldPrice(spec) {
    this.showKeyboard = false;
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

  ionBackdropTap(e) {
    console.log(e);
    this.presentAddSpeCard();
    //e.target.style.background = '#000';
    //console.log(e, e.target.style.background);
  }
  //======================================================================================
  async addSpec(itemSpeClass: string) {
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
    var spec: Object;
    if (oldSpec.hasOwnProperty('speClass')) {
      spec = this.specifyList[specName];
    } else {
      spec = oldSpec;
    }
    /*    //console.log('spec', spec);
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
          text: '刪除', handler: data => {*/
    //console.log(spec);
    this.deleteSpec(spec);
    /*    }
      }, { text: '取消', role: 'cancel', handler: () => { console.log('Cancel', oldSpec); } }
    ]
  });
  await alert.present();
  */
  }
  async sellingSpec(oldSpec: Object) {
    //console.log(oldSpec);
    var specName = oldSpec['specName'];
    var spec: Object;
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
            this.bag = {}
            // console.log(path, this.specifyList, Object.values(this.specifyList).length);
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
  selectSpecType(specType: any) { }
  /*
      console.log(specType, this.required, this.optional);
      if (specType == 'required') {
        if (this.required) { this.optional = false; this.specType = '必選'; }
      } else {
        if (this.optional) { this.required = false; this.specType = '選填'; }
      }
    }*/
  slot = false;
  changeSpec = [];
  async presentSlot() {    // console.log(this.specifyList)
    if (this.slot) {
      this.slot = false;
      // console.log(this.orderByTime(this.DB_specifyList), this.orderByTime(this.specifyList))

      // var path = this.url + '/menuList/id/' + this.storeId + '/' + this.nametoid[prodName];
      for (const key in this.specifyList) {
        const spec = await this.specifyList[key];
        console.log(this.specifyList[spec['specName']]['slot'], spec['specName']);

        // for (let i = 0; i < this.changeSpec.length; i++) {
        //   const specName = this.changeSpec[i];
        const specName = spec['specName'];
        let path = this.url + '/specifyList/patchSpec/' + this.storeId;
        let body: Object = {
          'specName': specName,
          'slot': this.specifyList[specName]['slot']
        };
        console.log(body);
        await this.fetchURL('post', path, body).then(res => {
          console.log('done');
          // this.DB_specifyList[spec['specName']]['slot'] = this.specifyList[spec['specName']]['slot'];
        }).catch(e => { console.log('httpClient_error', e); });
        // }
        // this.changeSpec = [];
        // }
        // console.log(path, body);
      }

    } else {
      this.slot = true;
      let specList = this.orderByTime(this.specifyList);
      for (let i = 0; i < specList.length; i++) {
        // console.log(specList);
        const spec = specList[i];
        this.specifyList[spec['specName']]['slot'] = i;
      }
      console.log(this.specifyList);
      this.changeRef.detectChanges();
    }
  }
  slotSpec(item, i) {
    // console.log(item, i)
    // console.log(this.specifyList);
    let oldSlot = this.specifyList[item['specName']]['slot'];
    // console.log(this.orderByTime(this.specifyList)[oldSlot + 1])
    this.specifyList[this.orderByTime(this.specifyList)[oldSlot + 1]['specName']]['slot'] = oldSlot;
    this.specifyList[item['specName']]['slot'] = oldSlot + 1;
    // console.log(item['specName'], this.orderByTime(this.specifyList)[oldSlot + 1]['specName'])
    // if (this.changeSpec.includes(item['specName'])) { } else {
    //   this.changeSpec.push(item['specName']);
    // }
    // if (this.changeSpec.includes(this.orderByTime(this.specifyList)[oldSlot + 1]['specName'])) { } else {
    //   this.changeSpec.push((this.orderByTime(this.specifyList)[oldSlot + 1]['specName']))
    // }
    // console.log(this.specifyList);
    // console.log(this.changeSpec);

  }
  addToClass(itemSpec: { specName: string | number; }) {
    // console.log('itemSpec', itemSpec, Boolean(this.bag[itemSpec.specName]));
    if (this.bag[itemSpec.specName]) {
      delete this.bag[itemSpec.specName];
    } else {
      this.bag[itemSpec.specName] = {
        specName: itemSpec.specName,
        speClass: this.speClass,
        isChecked: true
      };
    }
    this.changeRef.detectChanges();
    // console.log('this.speClass', this.speClass);
    // console.log(Boolean(this.bag[itemSpec.specName]));
    console.log('DB_bag', JSON.stringify(this.DB_bag));
    console.log(this.bag);
  }
  editSpeClass() {
    this.loading.create({ message: '正在保存...' }).then((response) => {
      response.present();
      this.waitFor().then(res => {
        // console.log(res);
        Promise.all([this.deleteDBSpec(res['readyDelete']), this.insertSpec(res['readyInsert'])])
          .then(() => {
            this.loading.dismiss().then(res => {
              this.bag = {}; this.DB_bag = {};
              this.goBack();
            }).catch(e => { this.presentToast('請檢查網路連線後，重新嘗試') })
          }).catch(e => {
            console.log('Promise.all', e)
            this.loading.dismiss().catch(e => { this.presentToast('請檢查網路連線後，重新嘗試') })
          })
      });
    });
  }
  waitFor() {
    return new Promise<object>((resolve, reject) => {
      let DB_bag = Object.values(this.DB_bag);
      let bag = Object.values(this.bag);
      let bagList = [];
      let dbList = [];
      for (const key in bag) {
        const item = bag[key];
        bagList.push(item['specName']);
      }
      for (const key in DB_bag) {
        const item = DB_bag[key];
        dbList.push(item['specName']);
      }// console.log(dbList);// console.log(bagList);
      let readyDelete = dbList.filter(function (val) {// console.log(val,bagList.indexOf(val))
        return bagList.indexOf(val) == -1;
      });
      // let readyDelete =[];
      // let readyInsert = [];
      // console.log(readyDelete);
      let readyInsert = bagList.filter(function (val) {
        // console.log(val,bagList.indexOf(val))
        return dbList.indexOf(val) == -1;
      });
      // console.log(readyInsert);
      resolve({ readyInsert, readyDelete })
    });
  }
  deleteDBSpec(readyDelete) {
    return new Promise<void>((resolve, reject) => {
      console.log('readyDelete', readyDelete, readyDelete.length)
      if (readyDelete.length) {
        for (let i = 0; i < readyDelete.length; i++) {
          const item = readyDelete[i];
          var body = {
            prodName: this.prodName,
            specName: item,
            speClass: this.speClass
          }
          // console.log(body, i);
          this.fetchURL('post', this.url + '/prod_speClass/deleteOne/' + this.storeId, body)
            .then(() => {
              delete this.DB_bag[item];
            }).catch((e) => { reject(); console.log('httpClient_error', e); });
        }
        resolve();
      } else {
        resolve();
      }
      console.log('deleteDBSpec done');
    });
  }
  insertSpec(readyInsert) {
    return new Promise<void>((resolve, reject) => {
      console.log('readyInsert', readyInsert, readyInsert.length)
      if (readyInsert.length) {
        for (let i = 0; i < readyInsert.length; i++) {
          const item = readyInsert[i];
          var body = {
            storeId: this.storeId,
            prodName: this.prodName,
            speClass: this.speClass,
            specName: item
          }
          // console.log(body, i);
          this.fetchURL('post', this.url + '/prod_speClass', body)
            .then(() => {
              this.DB_bag[item] = {};
              this.DB_bag[item]['speClass'] = this.speClass;
              this.DB_bag[item]['specName'] = item;
            }).catch((e) => { reject(); console.log('httpClient_error', e); });
        }
        resolve();
      } else {
        resolve();
      }
      console.log('insertSpec done');
    });
  }


  async presentToast(message: string) {
    const toast = await this.toastController.create({
      position: 'middle',
      message: message,
      duration: 1500,
      cssClass: 'toastBlack'
    });
    toast.present();
  }

  goBack() {
    //this.navCtrl.back();
    this.router.navigateByUrl('/addNewSpec/id/' + this.prodId);
  }
  //====================================fetchURL====================================================
  fetchURL(method: string, path: string, body: Object) {
    var option = { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) };
    var proxy = '';//'https://cors-anywhere.herokuapp.com/';
    if (method == 'get') {
      return new Promise<Object>((resolve, reject) => {
        this.httpClient.get(proxy + path)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          .subscribe(res => { resolve(res); }, error => { reject(error); });
      });
    } else if (method == 'post') {
      return new Promise<Object>((resolve, reject) => {
        this.httpClient.post(proxy + path, body, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          .subscribe(res => { resolve(res); }, error => { reject(error); });
      });
    } else if (method == 'patch') {
      return new Promise<Object>((resolve, reject) => {
        this.httpClient.patch(proxy + path, body, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          .subscribe(res => { resolve(res); }, error => { reject(error); });
      });
    } else if (method == 'delete') {
      return new Promise<Object>((resolve, reject) => {
        this.httpClient.delete(proxy + path, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          .subscribe(res => { resolve(res); }, error => { reject(error); });
      });
    } else { alert('method不屬於其中'); }
  }
  // (ionFocus)="focuskeyboard()" (ionBlur)="blurkeyboard()"
  showKeyboard = false;
  focuskeyboard() {
    this.showKeyboard = true;
  }
  blurkeyboard() {
    this.showKeyboard = false;
  }
}
