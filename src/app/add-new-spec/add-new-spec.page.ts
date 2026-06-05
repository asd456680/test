import { environment } from '../../environments/environment';

import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs/Observable';

import { NavController } from '@ionic/angular';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

import { PickerController } from '@ionic/angular';
import { ActionSheetController } from '@ionic/angular';

import { AlertController } from '@ionic/angular';
import { ToastController } from '@ionic/angular';
import { LoadingController } from '@ionic/angular';

import * as moment from 'moment';
import { ImagePicker } from '@ionic-native/image-picker/ngx';
import { Crop } from '@ionic-native/crop/ngx';
import { File } from '@ionic-native/file/ngx';

import { NativeStorage } from '@ionic-native/native-storage/ngx';
import { HTTP } from '@ionic-native/http/ngx';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';

import 'rxjs/add/operator/map'
import { stringify } from 'querystring';

import { ChangeDetectorRef } from '@angular/core';
import { Platform } from '@ionic/angular';
import { InAppBrowser } from '@ionic-native/in-app-browser/ngx';
import { throwIfEmpty } from 'rxjs/operators';


@Component({
  selector: 'app-add-new-spec',
  templateUrl: './add-new-spec.page.html',
  styleUrls: ['./add-new-spec.page.scss'],
})
export class AddNewSpecPage implements OnInit {

  constructor(
    public navCtrl: NavController, private route: ActivatedRoute, private router: Router,
    public toastController: ToastController, public alertController: AlertController, public loading: LoadingController,
    public actionSheetController: ActionSheetController, private picker: PickerController,
    private imagePicker: ImagePicker, private crop: Crop, private file: File,
    private navStorage: NativeStorage, private http: HTTP, private httpClient: HttpClient,
    private platform: Platform, private changeRef: ChangeDetectorRef// this.changeRef.detectChanges();
    , private iab: InAppBrowser
  ) { }

  objectValues = Object.values;
  objectKeys = Object.keys;

  orderByTime(prop: object) {//console.log(prop)
    var spec: any[] = Object.values(prop).sort(function (one, two) {
      //return parseInt(moment(one['createTime']).format('YYYYMMDDHHmmss')) - parseInt(moment(two['createTime']).format('YYYYMMDDHHmmss'));
      if (one['slot'] == two['slot']) {
        if (one['createTime'] == two['createTime']) {
          return one['prodName'] > two['prodName'] ? 1 : -1;
        }
        return one['createTime'] > two['createTime'] ? 1 : -1;
      }
      return parseInt(one['slot']) > parseInt(two['slot']) ? 1 : -1;
    });
    return spec;
  }
  // orderByTime(prop: string) {
  //   var spec = Object.values(prop).sort(function (one, two) {
  //     return one['createTime'] > two['createTime'] ? 1 : -1;
  //   });
  //   return spec;
  // }
  orderByPrice(prop: string) {
    var spec = Object.values(prop).sort(function (one, two) {
      return one['price'] < two['price'] ? 1 : -1;
    });
    return spec;
  }

  url = environment.apiUrl;


  page = '';

  storeId;
  status;
  identity;
  lastPage;

  showImageSrc = null;
  className: string;
  prodName: string;
  minPrice: number;
  descript: string = '';
  editField = '';


  prodNameList = [];

  prod_speClass = {};
  prod_specify = {};
  specifyList = {};
  speClassList = {};

  prodId: string;


  addSpeCard;

  speClass;
  specType = '選填';
  required = false;
  optional = true;
  specQuan: number;
  ngOnInit() { }
  ionViewWillLeave() {
    console.log('ionViewWillLeave');
    if (this.storeId) {
      const now = moment().format('YYYY-MM-DDTHH:mm:ss');
      this.fetchURL('patch', this.url + '/shopInfo/checkupdate/' + this.storeId, { updateMenu: now }).then(() => {});
    }
  }
  ionViewWillEnter() {
    console.log('ionViewWillEnter');
    this.platform.ready().then(() => {
      this.navStorage.getItem('shopInfo').then(
        data => {
          //console.log(data);
          this.storeId = data['nowUser'];
          this.status = data['status'];
          this.identity = data['identity'];
          this.className = data['className'];
          //============================================
          this.initData();
          //============================================
        }, error => {
          //this.presentLoading(2000, '取得資料中...');
          console.log(error);
  /*  
          this.identity = 'store';
          this.storeId = 'store111';//xinyitogo';//'edu4tlbv';//faf3zmd8';//x01f5l4t
          this.className = '純果茶';
          this.prodId = '2107';//38726';
          this.initData();
          //               */ this.presentLoading(2000, '網路不穩 請重新嘗試'); this.lastPage = 'editSpec'; this.router.navigateByUrl('/login'); console.log('goToLogin');
        });
    });
  }

  initData() {
    // this.className = this.route.snapshot.paramMap.get('className');
    // this.prodName = this.route.snapshot.paramMap.get('itemName');
    this.prodId = this.route.snapshot.paramMap.get('itemName');

    if (this.prodId) {
      this.page = 'edit';


    } else {
      this.page = 'addProd';

    }
    // addProd: /addNewSpec  edit:  /addNewSpec/id/:prodId
    this.getProd();
  }

  getProd() {
    this.loading.create(/*{ message: '取得資料中...' }*/).then((response) => {
      response.present();
      //console.log('getProd');
      var prodNameList = [];
      var path = this.url + '/menuList/checkProdName/' + this.storeId;
      //console.log('prodId', this.prodId, Boolean(this.prodId));
      this.fetchURL('get', path, {})
        .then(data => {  //console.log(data);
          for (const key in data) {
            const prod = data[key];
            prodNameList.push(prod['prodName']);
          }
          //console.log(prodNameList);
          this.prodNameList = prodNameList;
          //console.log(this.prodId, Boolean(this.prodId))
          if (this.prodId) {
            // this.page = 'edit';
            // this.getImageSrc();
            this.getProdDetail().then(async prodName => {
              this.prodName = this.trim(prodName);
              //console.log(this.page, this.prodName);
              //console.log(this.prod_speClass, this.prod_specify, this.speClassList);
              await Promise.all([this.get_prod_specify(), this.get_speClassList()]).then(() => {
                this.get_prod_speClass().then(() => {
                  this.changeRef.detectChanges();
                  this.loading.dismiss().then(res => { /*console.log(res);*/ }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
                }).catch(e => {
                  this.loading.dismiss().then(res => { this.presentToast('請下拉更新'); }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
                }); //console.log(this.prod_speClass, this.prod_specify, this.speClassList);
              }).catch(e => {
                this.loading.dismiss().then(res => { this.presentToast('請下拉更新'); }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
                console.log('Promise.all', e);
              })
            }).catch(e => {
              //console.log('getProdDetail', this.page, this.prodName);
              this.loading.dismiss().then(res => { this.presentToast('請下拉更新'); }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
              console.log('getProdDetail', e);
            })
          } else {
            console.log(this.page, 'addProd');
            this.page = 'addProd';
            this.prodName = "";
            this.descript = '';
            this.loading.dismiss().then(res => { /*console.log(res);*/ }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
          }
          // } else {
          //   console.log('addProd');
          // this.page = 'addProd';
          // ths.descript = '';
          //   this.get_prod_specify().then(() => {
          //     this.loading.dismiss().then(res => { /*console.log(res);*/ }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
          //     this.changeRef.detectChanges();
          //   })
          // }
        }).catch(e => {
          this.loading.dismiss().then(res => { /*console.log(res);*/ }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
        });
    });
  }
  picture
  getProdDetail() {
    return new Promise<string | void>(async (resolve, reject) => {//console.log('getProdDetail');
      let path = this.url + '/menuList/id/' + this.storeId + '/' + this.prodId;
      this.fetchURL('get', path, {})
        .then(data => {
          var prod = data[0];
          //console.log('prod', prod);
          this.minPrice = prod['minPrice'];
          if (prod['descript']) { this.descript = prod['descript']; } else { this.descript = ''; }
          resolve(data[0]['prodName']);
        }).then(() => { }).catch(e => {
          reject();
        });

      const toast = await this.toastController.create({
        position: 'bottom',
        message: '正在載入圖片....',
        cssClass: 'toastBlack_sm'
      });
      toast.present();
      this.fetchURL('get', this.url + '/menuList/foundOnePic/' + this.storeId + '/' + this.prodId, {})
        .then(prod => {
          //console.log(prod)
          if (prod[0]['picture']) {
            this.showImageSrc = 'data:image/jpeg;base64,' + prod[0]['picture'];
          } else {
            this.showImageSrc = null;
          }
          // setTimeout(()=>{ },3000)
          toast.dismiss().then(() => console.log('toast.dismiss'));
        }).catch(e => {
          this.showImageSrc = null;
          toast.dismiss().then(() => console.log('null_toast.dismiss'));
        });
    });
  }

  get_specifyList() {
    return new Promise<void>((resolve, reject) => {
      this.fetchURL('get', this.url + '/specifyList/' + this.storeId, {})
        .then(data => {
          for (const key in data) {
            const spec = data[key];
            this.specifyList[spec['specName']] = spec;
          }
          //console.log('this.specifyList', this.specifyList);
          resolve();
        }).catch(e => { resolve(); });//console.log(e); resolve(); });
    });
  }
  get_speClassList() {
    return new Promise<void>((resolve, reject) => {
      this.fetchURL('post', this.url + '/speClassList/getClass/' + this.storeId, { prodName: this.prodName })
        .then(data => {
          for (const key in data) {
            const spec = data[key];
            this.speClassList[spec['speClass']] = spec;
            this.prod_speClass[spec['speClass']] = {};
          }
          //console.log('this.speClassList_', this.speClassList);
          resolve();
        }).catch(e => { /* resolve(); */console.log(e); resolve(); });
    });
  }
  get_prod_speClass() {
    return new Promise<void>((resolve, reject) => {
      this.get_specifyList().then(() => {
        this.fetchURL('post', this.url + '/prod_speClass/getList/' + this.storeId, { prodName: this.prodName })
          .then(data => {
            //console.log('prod_speClass_', data);
            //this.prod_speClass = data;
            for (const key in data) {
              const item = data[key];
              //console.log(item);
              if (this.prod_speClass[item['speClass']]) {
                this.prod_speClass[item['speClass']][item['specName']] = item;
                // console.log(this.prod_speClass[item['speClass']][item['specName']]);
                // console.log(item['specName']);
                //console.log(this.specifyList[item['specName']]);
                if (this.specifyList[item['specName']]) {
                  this.prod_speClass[item['speClass']][item['specName']]['createTime'] = this.specifyList[item['specName']]['createTime'];
                  this.prod_speClass[item['speClass']][item['specName']]['slot'] = this.specifyList[item['specName']]['slot'];
                }
              }
              //if(this.prod_speClass[item['speClass']]){this.prod_speClass[item['speClass']]={};}
            }
            //console.log('this.prod_speClass_', this.prod_speClass);
            resolve();
          }).catch(e => { /* resolve(); */console.log(e); resolve(); });
      });
    });
  }
  get_prod_specify() {
    return new Promise<void>((resolve, reject) => {
      this.fetchURL('post', this.url + '/prod_specify/getPrice/' + this.storeId, { prodName: this.prodName })
        .then(data => {
          for (const key in data) {
            const spec = data[key];
            this.prod_specify[spec['specName']] = spec;
          }
          //console.log('this.prod_specify_', this.prod_specify);
          resolve();
        }).catch(e => { resolve(); });//console.log(e); resolve(); });
    });
  }

  async patchName() {
    const alert = await this.alertController.create({
      header: '修改商品名稱',
      message: '請勿使用「手機表情符號」！！！！！！\n\n\n 請勿用「手機表情符號」！！！！！ \n\n\n',
      subHeader: '勿用「手機表情符號」，可能造成未知的錯誤',
      inputs: [
        { name: 'prodName', type: 'text', placeholder: this.prodName, value: this.prodName }
      ],
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { /*console.log('Confirm Cancel'); */ }
        }, {
          text: '確定', handler: data => {
            // console.log(this.prod_speClass);
            // console.log(this.prod_specify);
            // console.log(this.speClassList);
            // console.log(this.specifyList);

            this.fetchURL('patch', this.url + '/menuList/patchname/' + this.storeId, {
              oldName: this.prodName,
              prodName: this.trim(data.prodName)
            }).then(data => {              // console.log('data', data);
              this.prodName = this.trim(data[0].prodName);
              this.changeRef.detectChanges();
            }).catch(e => { this.presentToast('請勿使用「表情符號」，重新再試'); console.log(e); });
          }
        }
      ]
    });
    await alert.present();
  }

  showKeyboard = false;
  focuskeyboard() {
    this.showKeyboard = true;
  }
  blurkeyboard() {
    this.showKeyboard = false;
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


  // oldSpec;
  oldSpecName;
  oldSpecPrice;
  focusOldName(oldSpec) {
    this.showKeyboard = true;
    console.log(oldSpec);
    this.oldSpecName = oldSpec['specName'];
  }
  focusOldPrice(oldSpec) {
    this.showKeyboard = true;
    console.log(oldSpec);
    this.oldSpecName = oldSpec['specName'];
    this.oldSpecPrice = oldSpec['price'];
    console.log(oldSpec, this.oldSpecName, this.oldSpecPrice)
  }
  blurOldSpec(spec) {
    this.showKeyboard = false;
    if (spec['specName']) {
      if (spec['specName'] == this.oldSpecName) {

      } else {
        var specName = this.oldSpecName;
        var path = this.url + '/prod_specify/patchName/' + this.storeId;//console.log(path);
        var body: Object = {
          'specName': spec['specName']
          , prodName: this.prodName
          , oldName: this.oldSpecName
        }
        console.log(body);
        this.fetchURL('post', path, body)
          .then(res => {
            console.log(this.prod_specify);
            this.prod_specify[spec['specName']] = this.prod_specify[this.oldSpecName];
            delete this.prod_specify[this.oldSpecName];
            // this.oldSpecName = undefined;
            //console.log(path, res);

          }).catch(e => { this.presentToast('勿輸入表情符號，或確認價格需大於1'); console.log('httpClient_error', e); });
      }
    } else {
      spec['specName'] = this.oldSpecName;
      this.presentToast('請輸入價格');
    }

  }

  blurOldPrice(spec) {
    this.showKeyboard = false;
    console.log(spec);
    console.log(this.oldSpecName, this.oldSpecPrice)
    if (spec['price']) {
      if (spec['price'] == this.oldSpecPrice) {
      } else {
        var specName = spec['specName'];
        // console.log(this.prod_specify, this.oldSpecName);
        // console.log(this.prod_specify[specName], this.prod_specify[specName]['price']);
        this.prod_specify[specName]['price'] = spec['price'];
        var path = this.url + '/prod_specify/patchPrice/' + this.storeId;//console.log(path);
        var body: Object = {
          'specName': spec['specName']
          , prodName: this.prodName
          , 'price': parseInt(spec['price'])
        };
        // console.log(path, JSON.stringify(body));
        this.fetchURL('post', path, body)
          .then(res => {
            this.oldSpecName = undefined;
            this.oldSpecPrice = undefined;
            //console.log(path, res);

          }).catch(e => { this.presentToast('勿輸入表情符號，或確認價格需大於1'); console.log('httpClient_error', e); });
      }
    } else {
      spec['price'] = this.oldSpecPrice;
      this.presentToast('請輸入價格');
    }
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
    console.log(this.newSpecName, this.newSpecPrice);
    if (this.newSpecName) {
      if (!this.newSpecPrice) {// if (this.speClass == '價格') {
        this.newSpecPrice = 1;// } else { this.newSpecPrice = 0; } 
      }

      var path = this.url + '/prod_specify';
      var newSpec = {};
      newSpec = {
        'storeId': this.storeId,
        'prodName': this.prodName,//prodId,
        'specName': this.newSpecName,
        'price': this.newSpecPrice
      };
      this.prod_specify[this.newSpecName] = newSpec;
      this.prod_specify[this.newSpecName]['createTime'] = createTime;
      this.prod_specify[this.newSpecName]['stopSelling'] = 0;

      this.fetchURL('post', path, newSpec)
        .then(res => {
          this.newSpecName = undefined;
          this.newSpecPrice = undefined;
          //console.log(path, res);
        }).catch(e => {
          this.presentToast('相同價格已存在');
          console.log('httpClient_error', e);

        });
    } else {
      this.presentToast('請輸入規格名稱');
      const newSpec = document.getElementById("newSpec");
      newSpec.focus();
    }
  }

  focusSpeClass() {
    this.showKeyboard = true;
  }

  blurSpeClass() {
    this.showKeyboard = false;
  }
  //======================================================================================
  async addSpec(itemSpeClass) {
    //console.log(itemSpeClass, this.prodName);
    if (this.prodName) {//prodId) {
      const alert = await this.alertController.create({
        header: '新增細項',
        subHeader: '請勿使用「表情符號、空格、 / . % # 」，可能造成未知的錯誤',
        inputs: [
          { name: 'specName', type: 'text', placeholder: '大杯' },
          { name: 'price', type: 'tel', placeholder: '價格' },
        ],
        buttons: [
          {
            text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { /*console.log('Confirm Cancel'); */ }
          }, {
            text: '確定', handler: data => {
              data.specName = this.trim(data.specName);
              if (data.specName) {
                var createTime = moment().format('YYYY-MM-DDTHH:mm:ss');
                if (!data.price) { if (itemSpeClass == '價格') { data.price = 1 } else { data.price = 0; } }

                var path = this.url + '/prod_specify';
                var newSpec = {};
                if (itemSpeClass == '價格') {
                  newSpec = {
                    'storeId': this.storeId,
                    'prodName': this.prodName,//prodId,
                    'specName': data.specName,
                    'price': parseInt(data.price)
                  };
                  this.prod_specify[data.specName] = newSpec;
                  this.prod_specify[data.specName]['createTime'] = createTime;
                  this.prod_specify[data.specName]['stopSelling'] = 0;
                } else {
                  newSpec = {
                    'storeId': this.storeId,
                    'specName': data.specName,
                    'price': parseInt(data.price)
                  };
                  this.specifyList[data.specName] = newSpec;
                  this.specifyList[data.specName]['createTime'] = createTime;
                  this.specifyList[data.specName]['stopSelling'] = 0;
                }

                this.fetchURL('post', path, newSpec)
                  .then(res => {
                    //console.log(path, res);
                  }).catch(e => {
                    console.log('httpClient_error', e);

                  });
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

            if (oldSpec.hasOwnProperty('speClass')) {
              this.specifyList[specName]['stopSelling'] = spec['stopSelling'];
              var path = this.url + '/specifyList/patchSpec/' + this.storeId;// + '/' + specName;
              var body: Object = {
                'stopSelling': spec['stopSelling']
                , 'specName': specName
              }
            } else {
              this.prod_specify[specName]['stopSelling'] = spec['stopSelling'];
              var path = this.url + '/prod_specify/patchPrice/' + this.storeId;// + '/' + this.prodName + '/' + specName;
              var body: Object = {
                'stopSelling': spec['stopSelling']
                , 'specName': specName
                , 'prodName': this.prodName
              }
            }
            //console.log(path);
            this.fetchURL('post', path, body)
              .then(res => {
                //console.log(path, res);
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

  async sellSpec(oldSpec: Object) {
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

            if (oldSpec.hasOwnProperty('speClass')) {
              this.specifyList[specName]['stopSelling'] = spec['stopSelling'];
              var path = this.url + '/specifyList/patchSpec/' + this.storeId;// + '/' + specName;
              var body: Object = {
                'stopSelling': spec['stopSelling']
                , 'specName': specName
              }
            } else {
              this.prod_specify[specName]['stopSelling'] = spec['stopSelling'];
              var path = this.url + '/prod_specify/patchPrice/' + this.storeId;// + '/' + this.prodName + '/' + specName;
              var body: Object = {
                'stopSelling': spec['stopSelling']
                , 'specName': specName
                , 'prodName': this.prodName
              }
            }
            //console.log(path);
            this.fetchURL('post', path, body)
              .then(res => {
                //console.log(path, res);
              }).catch(e => { console.log('httpClient_error', e); });
          }
        }, { text: '取消', role: 'cancel', handler: () => { console.log('Cancel', oldSpec); } }
      ]
    });
    await alert.present();
  }
  async deleteSpec(oldSpec) {
    const alert = await this.alertController.create({
      header: '確定刪除' + oldSpec['specName'] + '？',
      subHeader: '將無法回復。',
      buttons: [
        { text: '取消', role: 'cancel', handler: () => { console.log('Cancel', oldSpec); } },
        {
          text: '刪除', handler: data => {
            console.log(oldSpec);
            if (oldSpec.hasOwnProperty('speClass')) {
              delete this.specifyList[oldSpec['specName']];
              var path = this.url + '/specifyList/deleteSpec/' + this.storeId;
              var body: Object = {
                'specName': oldSpec['specName']
              }
            } else {
              delete this.prod_specify[oldSpec['specName']];
              var path = this.url + '/prod_specify/deletePrice/' + this.storeId;
              var body: Object = {
                'specName': oldSpec['specName']
                , 'prodName': this.prodName
              }
            }
            this.fetchURL('post', path, body)
              .then(res => {
                //console.log(path, res);

              }).catch(e => { console.log('httpClient_error', e); });
          }
        }
      ]
    });
    await alert.present();
  }
  //=================================================================
  goToEditSpec(oldSpeClass) {
    console.log('goToEditSpec_oldSpeClass', oldSpeClass);
    if (this.prodName) {
      this.navStorage.setItem('editSpec', {
        'storeId': this.storeId,
        'speClass': oldSpeClass,
        'prodName': this.prodName,
        'prodId': this.prodId
      });
      if (this.page == 'addProd') {
        var path = this.url + '/menuList';
        var body: Object = {
          'storeId': this.storeId,
          'className': this.className,
          'prodName': this.prodName,
          'descript': this.descript,
          'updateField': 1
        }
        this.fetchURL('post', path, body)
          .then(res => {
            //console.log(path, res);
            this.router.navigateByUrl('/editSpec');//' + oldSpeClass + '/' + this.prodName);
          }).catch(e => { console.log('httpClient_error', e); });
      } else {
        // var path = this.url + '/menuList/' + this.storeId + '/' + this.prodName;
        var path = this.url + '/menuList/id/' + this.storeId + '/' + this.prodId;
        var body: Object = {
          'descript': this.descript,
          'updateField': 1
        };
        this.fetchURL('patch', path, body)
          .then(res => {
            //console.log(path, res);
            this.router.navigateByUrl('/editSpec');//' + oldSpeClass + '/' + this.prodName);
          }).catch(e => { console.log('httpClient_error', e); });
      }
    } else {
      this.presentToast('請輸入商品名稱');
    }

  }

  addSpeClass() {
    if (this.speClass) {
      this.speClass = this.trim(this.speClass);
      this.prodName = this.trim(this.prodName);

      var validaSpeClass = Object.values(this.speClassList).some(item => { return item['speClass'] == this.speClass; });
      if (validaSpeClass) {
        this.presentToast('重複的分類名稱');
      } else {
        var createTime = moment().format('YYYY-MM-DDTHH:mm:ss');
        if (this.required) { this.specType = '必選'; } else { this.specType = '選填'; }
        var path = this.url + '/speClassList';
        var body: Object = {
          'storeId': this.storeId,
          'prodName': this.prodName,
          'speClass': this.speClass,
          'specType': this.specType,
          'specQuan': this.specQuan,
          'prodId': this.prodId
        }
        this.fetchURL('post', path, body)
          .then(res => {
            //console.log(path, res);
            this.speClassList[this.speClass] = {
              'speClass': this.speClass,
              'createTime': parseInt(createTime),
              'specType': this.specType,
              'specQuan': this.specQuan,
              'prodId': this.prodId
            };

            this.presentAddSpeCard(false);
            //console.log(this.speClassList);
          }).catch(e => { console.log('httpClient_error', e); });
      }
    } else {
      this.presentToast('輸入分類名稱');
    }
  }

  async actionSpeClass(speClassName) {
    console.log(this.speClassList[speClassName])
    const alert = await this.alertController.create({
      buttons: [
        {
          text: `編輯必選/選填`, handler: data => {
            this.actionSCT(speClassName);
          }
        },
        {
          text: `編輯最多可選擇數量`, handler: data => {
            this.actionSCQ(speClassName);
          }
        },
        {
          text: `刪除「${speClassName}」`, cssClass: 'secondary', handler: data => {
            this.deleteSpeClass(speClassName);
          }
        },
        {
          text: '取消', role: 'cancel', handler: () => { console.log('Cancel'); }
        }]
    });
    await alert.present();
  }
  async actionSCQ(speClassName) {
    const speclisId = this.speClassList[speClassName]['speclisId'].toString();
    const currentSpecQuan = this.speClassList[speClassName]['specQuan'] || '';

    const alert = await this.alertController.create({
      header: '最多可選擇數量',
      inputs: [
        { name: 'specQuan', placeholder: '輸入數量', type: 'number', value: currentSpecQuan }
      ],
      buttons: [
        {
          text: '編輯完成',
          handler: data => {
            console.log('輸入的 specQuan:', data.specQuan);
            const inputValue = data.specQuan;
            if (inputValue === undefined || inputValue === null || inputValue === '' || isNaN(inputValue) || Number(inputValue) < 0) {
              this.presentToast('請輸入有效的非負整數，需>=1');
              return false; // 阻止 alert 關閉
            }
            const path = `${this.url}/speClassList/patchspeclistId/${this.storeId}/${speclisId}`;

            this.fetchURL('patch', path, { specQuan: data.specQuan })
              .then(res => {
                this.speClassList[speClassName]['specQuan'] = data.specQuan;
                this.presentToast('成功修改');
                this.changeRef.detectChanges();
              })
              .catch(e => {
                console.log('httpClient_error', e);
              });
          }
        },
        {
          text: '取消', role: 'cancel', handler: () => { console.log('取消修改'); }
        }
      ]
    });

    await alert.present();
  }
  async actionSCT(speClassName) {
    let speclisId = this.speClassList[speClassName]['speclisId'].toString();
    let isRequired = this.speClassList[speClassName]['specType'] === '必選';

    const alert = await this.alertController.create({
      header: '是否為必選',
      inputs: [
        { name: 'specType', label: '必選', type: 'radio', value: '必選', checked: isRequired },
        { name: 'specType', label: '選填', type: 'radio', value: '選填', checked: !isRequired }
      ],
      buttons: [
        {
          text: '編輯完成', handler: (data) => {
            // data 就是 '必選' 或 '選填'
            console.log('選擇結果:', data);

            const path = this.url + '/speClassList/patchspeclistId/' + this.storeId + '/' + speclisId;

            this.fetchURL('patch', path, { specType: data })
              .then(res => {
                this.speClassList[speClassName]['specType'] = data;
                this.presentToast('成功修改');
                this.changeRef.detectChanges();
              })
              .catch(e => {
                console.log('httpClient_error', e);
              });

            console.log(this.speClassList[speClassName], '更新後 specType:', data);
          }
        },
        { text: '取消', role: 'cancel', handler: () => { console.log('取消修改'); } }
      ]
    });

    await alert.present();
  }

  async deleteSpeClass(speClassName) {
    const alert = await this.alertController.create({
      header: '確定刪除「' + speClassName + '」？',
      buttons: [
        { text: '取消', role: 'cancel', handler: () => { console.log('Cancel'); } },
        {
          text: '確定', cssClass: 'secondary', handler: data => {
            var path = this.url + '/speClassList/deleteClass/' + this.storeId;
            this.fetchURL('post', path, { prodName: this.prodName, speClass: speClassName })
              .then(res => {
                delete this.speClassList[speClassName];
                delete this.prod_speClass[speClassName];
                //console.log(this.prod_speClass[speClassName]);
                this.presentToast('已刪除');

                this.changeRef.detectChanges();
              }).catch(e => { console.log('httpClient_error', e); });
          }
        }
      ]
    });
    await alert.present();
  }


  //=================================================================
  presentAddSpeCard(speClass) {
    if (this.prodName) {
      if (this.page == 'addProd') {
        this.checkProdName(this.prodName).then(v => {
          var path = this.url + '/menuList';
          var body: Object = {
            'storeId': this.storeId,
            'className': this.className,
            'prodName': this.prodName,
            'descript': this.descript,
            'updateField': 1
          };
          this.fetchURL('post', path, body)
            .then(data => {
              console.log(data);
              this.prodId = data.toString();
              this.page = 'edit';
            });
        });

      } else { }
      if (speClass) { this.speClass = speClass; } else { }
      if (this.addSpeCard) {
        this.addSpeCard = false;
        this.speClass = '';
        console.log('關閉SpeCard');
      } else {
        this.addSpeCard = true;
        console.log('打開SpeCard');
      }
    } else {
      this.presentToast('請輸入商品名稱');
    }
  }

  //======================================================================================

  //======================================================================================

  goToLINE() {
    this.platform.ready().then(() => {
      console.log('goToLINE', 'https://line.me/ti/g/XoTKNh8RUO');
      this.iab.create('http://line.me/ti/g/XoTKNh8RUO');
    });
  }
  async cancelProd() {
    let img = `<img src="assets/images/LINE_outline.jpg" alt="line詢問" style="border-radius: 2px">`
    const alert = await this.alertController.create({

      header: '遇到問題了嗎？ 立即詢問',
      // message:img,
      buttons: [
        {
          text: '立即詢問', cssClass: 'secondary', handler: () => {
            this.goToLINE();
          }
        },
        {
          text: '繼續編輯', role: 'cancel', handler: () => { console.log('Cancel'); }
        },
        {
          text: '離開', handler: data => {
            let now = moment().format("YYYY-MM-DDTHH:mm:ss");

            this.navStorage.setItem('shopInfo', {
              storeId: this.storeId,
              nowUser: this.storeId,
              className: this.className,
              lastPage: 'addNewSpec',
              status: 'logged_in',
              identity: 'store',
            });
            this.fetchURL('patch', this.url + '/shopInfo/checkupdate/' + this.storeId, { updateMenu: now })
              .then(() => {
                console.log(now);
              });

            this.checkSpec('saveProd').then(() => {
              this.loading.create({ message: '正在保存...' }).then((response) => {
                response.present();
                this.loading.dismiss().then(res => { /*console.log(res);*/ }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
                this.router.navigateByUrl('/tabs/(menu:menu)');
              });
            }).catch(e => {
              if (e['type'] == '至少一組細項') {
                this.loading.create({ message: '至少一組細項...' }).then((response) => {
                  response.present();
                  var classList = e['error'];
                  //console.log(classList);
                  if (classList) {
                    for (const key in classList) {
                      if (classList[key]) { } else {
                        //console.log(key);
                        var path = this.url + '/speClassList/deleteClass/' + this.storeId;
                        this.fetchURL('post', path, { prodName: this.prodName, speClass: key })
                          .then(res => {
                            //console.log(path, res);

                            this.loading.dismiss().then(res => { /*console.log(res);*/ }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
                            this.router.navigateByUrl('/tabs/(menu:menu)');
                          }).catch(e => {
                            this.loading.dismiss().then(res => { /*console.log(res);*/ }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
                            this.router.navigateByUrl('/tabs/(menu:menu)');
                            console.log('httpClient_error', e);
                          });

                      }
                    }
                  }
                });
              } else if (e['type'] == '輸入價格') {
                var path = this.url + '/menuList/id/' + this.storeId + '/' + this.prodId
                this.loading.create({ message: '未輸入價格，將刪除此產品...' }).then((response) => {
                  response.present();
                  this.fetchURL('delete', path, {})
                    .then(res => {
                      this.loading.dismiss().then(res => { /*console.log(res);*/ }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
                      this.router.navigateByUrl('/tabs/(menu:menu)');
                    }).catch(e => {
                      console.log('httpClient_error', e);
                      this.loading.dismiss().then(res => { /*console.log(res);*/ }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
                      this.router.navigateByUrl('/tabs/(menu:menu)');
                    });
                });
              } else {
                this.loading.create({ message: '未成功，請重新再試...' }).then((response) => {
                  response.present();
                  this.loading.dismiss().then(res => { /*console.log(res);*/ }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
                  this.router.navigateByUrl('/tabs/(menu:menu)');
                });
              }
            })
          }
        }
      ]
    });
    await alert.present();

  }
  trim(str) {
    var trimContent: string = str.trim();
    console.log('trimB-' + str + '-');
    console.log('trimA-' + trimContent + '-');
    return trimContent;
  }

  async checkSpec(type) {
    return new Promise<void>((resolve, reject) => {
      if (type == 'saveProd') {
        if (this.prodName) {
          var classList = {};
          //console.log(this.speClassList)
          for (const key in this.speClassList) {
            //console.log(this.prod_speClass[key], Boolean(this.prod_speClass[key]));
            if (this.prod_speClass[key]) {
              if (Object.values(this.prod_speClass[key]).length) {
                classList[key] = true;
              } else {
                classList[key] = false;
              }
            } else {
              classList[key] = false;
            }
          } //console.log(classList);
          /*for (const key in this.prod_speClass) {
            const element = this.prod_speClass[key];
            console.log(element);
            if (classList[element['speClass']]) { } else {
              classList[element['speClass']] = true;
            }
          } console.log(classList);*/
          var checkClass = Object.values(classList).every(classItem => {
            //console.log(classItem, Boolean(classItem));
            return Boolean(classItem);
          });
          //console.log('checkClass', checkClass);
          if (Object.values(this.prod_specify).length) {
            if (checkClass) {
              // if (this.showImageSrc) { this.uploadImage(this.showImageSrc); }
              resolve();
            } else {
              reject({ type: '至少一組細項', error: classList });
            }
          } else {
            reject({ type: '輸入價格', error: {} });
          }
        } else {
          reject({ type: '請輸入商品名稱', error: {} });
        }
      } else if (type == 'addOtherSpec') {
        if (this.prodName) {
          if (Object.values(this.prod_specify).length) {
            this.presentAddSpeCard(false);
            resolve();
          } else {
            this.presentToast('需先輸入一組價格');
          }
        } else {
          this.presentToast('請輸入商品名稱');
        }
      } else {
        reject({ type: '未知的返回', error: {} });
      }
      //specifyList
      //0: {specName: "a1", createTime: "2021-04-20T06:45:17.000Z", price: 100, stopSelling: 0}
      //1: {specName: "a2", createTime: "2021-04-20T06:45:17.000Z", price: 200, stopSelling: 0}
      //specifyList[a2]=item

      //speClassList
      //0: {speClass: "aa11", specType: "選填", createTime: "2021-04-20T07:08:08.000Z"}
      //speClassList[aa11]=item

      //prod_speClass
      //0: {specName: "a1", speClass: "aa11"}
      //prod_speClass[0][speClass]=item

      //prod_specify
      //0: {specName: "21", stopSelling: 0, createTime: "2021-04-17T07:12:02.000Z", price: 99}
      //prod_specify[21]=item

      /*
          if (type == 'backButton') {
            this.router.navigateByUrl('/tabs/(menu:menu)');
          } else {
            var spec = this.prod_specify;
            if (type == 'saveProd') {
              if (Object.values(spec).length) {
                if (this.showImageSrc) { this.uploadImage(this.showImageSrc); }
                this.router.navigateByUrl('/tabs/(menu:menu)');
              } else {
                this.presentToast('至少輸入一組價格');
                this.addSpec('價格');
              }
            } else if (type == 'addOtherSpec') {
              if (Object.values(spec).length) {
                this.presentAddSpeCard();
              } else {
                this.presentToast('需先輸入一組價格');
              }
            } else {
              console.log(type);
              this.router.navigateByUrl('/tabs/(menu:menu)');
            }
          }  */
    });
  }

  async saveProd() {
    const alert = await this.alertController.create({
      header: '確定保存',
      buttons: [
        {
          text: '立即詢問', cssClass: 'secondary', handler: () => {
            this.goToLINE();
          }
        },
        {
          text: '保存', handler: () => {
            this.checkSpec('saveProd').then(v => {
              this.prodName = this.trim(this.prodName);
              if (this.page == 'addProd') {//輸入完價格保存  
                this.checkProdName(this.prodName).then(v => {
                  var path = this.url + '/menuList';
                  var body: Object = {
                    'storeId': this.storeId,
                    'className': this.className,
                    'prodName': this.prodName,
                    'descript': this.descript,
                    'updateField': 1
                  };
                  this.fetchURL('post', path, body)
                    .then(data => {
                      this.prodId = data.toString();
                      this.page = 'edit';
                      this.checkMinPrice();
                    }).catch(e => {
                      this.presentToast(JSON.stringify(e));
                    });
                }).catch(e => {
                  console.log(e);
                });
              } else { //編輯商品或進過editSpec後的editPage
                this.checkMinPrice();
              }
            }).catch(e => {
              if (e['type'] == '至少一組細項') {
                var error = ''; var classList = e['error'];
                for (const key in classList) {
                  if (classList[key]) { } else {
                    if (error) { error = error + '、' + key } else { error = key }
                  }
                }
                this.presentToast(error + e['type']);
              } else {
                this.presentToast(e['type']);
              }
            });
          }
        }
      ]
    });
    await alert.present();
  }
  //======================================================================================

  checkProdName(prodName) {
    return new Promise<void>((resolve, reject) => {
      if (prodName == '') {
        reject();
        this.presentToast('輸入商品名稱');
      } else {
        prodName = this.trim(prodName);
        this.prodName = this.trim(this.prodName);
        var required = this.prodNameList.some(name => { return name == prodName; });
        console.log('checkprodName', required);
        if (required) {
          this.presentToast('已存在此名稱');
          this.prodName = '';
          reject();
        } else { //正常流程的「新增商品」
          resolve();
        }
      }
    });
  }
  // patchAllSpec() {
  //   return new Promise<void>((resolve, reject) => {
  //     if (this.prodName == this.prodId) {
  //       resolve();
  //     } else {
  //       this.fetchURL('patch',this.url+'/prod_speClass/'+this.prodName,this.prod_speClass).then(res=>{

  //       })
  //     }
  //   });
  // }

  checkMinPrice() {
    let now = moment().format("YYYY-MM-DDTHH:mm:ss");

    this.navStorage.setItem('shopInfo', {
      storeId: this.storeId,
      nowUser: this.storeId,
      className: this.className,
      lastPage: 'addNewSpec',
      status: 'logged_in',
      identity: 'store',
    });
    this.fetchURL('patch', this.url + '/shopInfo/checkupdate/' + this.storeId, { updateMenu: now })
      .then(() => {
        console.log(now);
      });

    this.loading.create({ message: '正在保存...' }).then((response) => {
      response.present();
      //console.log('checkMinPrice');//  if (this.prodName) {//this.patchAllSpec().then(res => {
      var spec = this.prod_specify;
      var minPrice;
      for (const key in spec) {
        const spe = spec[key];
        var price = spe['price'];
        if (!minPrice) { minPrice = price; }
        if (price < minPrice) { minPrice = price; }
        //console.log(price, minPrice);
      }
      this.prodName = this.trim(this.prodName);
      if (this.minPrice != minPrice) {
        //console.log(this.minPrice, minPrice);
        var path = this.url + '/menuList/id/' + this.storeId + '/' + this.prodId;
        var body: Object = {
          'prodName': this.prodName,//prodId,
          'minPrice': parseInt(minPrice),
          'descript': this.descript,
          'updateField': 1
        };
        this.fetchURL('patch', path, body)
          .then(data => {
            this.loading.dismiss().then(res => { /*console.log(res);*/ }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
            this.presentToast('成功保存');
            this.router.navigateByUrl('/tabs/(menu:menu)');
          }).catch(e => {
            console.log(e);
            this.loading.dismiss().then(async res => {
              var sMsg = '請勿使用表情符號';
              const toast = await this.toastController.create({
                position: 'middle',  //default:"bottom" | "middle" | "top"
                message: sMsg,
                duration: 5000,
                cssClass: 'toastBlack_i'
              });
              toast.present();
              /*console.log(res);*/
            }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
          });
      } else {
        var path = this.url + '/menuList/id/' + this.storeId + '/' + this.prodId;
        var body: Object = {
          'prodName': this.prodName,//prodId,
          'descript': this.descript,
          'updateField': 1
        };
        this.fetchURL('patch', path, body)
          .then(data => {
            this.loading.dismiss().then(res => { /*console.log(res);*/ }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
            this.presentToast('成功保存');
            this.router.navigateByUrl('/tabs/(menu:menu)');
          }).catch(e => {
            console.log(e);
            this.loading.dismiss().then(async res => {
              var sMsg = '請勿使用表情符號';
              const toast = await this.toastController.create({
                position: 'middle',  //default:"bottom" | "middle" | "top"
                message: sMsg,
                duration: 5000,
                cssClass: 'toastBlack_i'
              });
              toast.present();
              /*console.log(res);*/
            }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
            // this.loading.dismiss().then(res => { this.presentToast('網路不穩請重新嘗試')/*console.log(res);*/ }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
          });
      }
    });
    //});
    //} else { this.checkSpec('backButton');}
  }


  //this.presentLoading();
  async presentLoading(sec, msg) {
    const loading = await this.loading.create({
      cssClass: 'my-custom-class',
      translucent: true,
      message: msg,
      duration: sec
    });
    await loading.present();
    const { role, data } = await loading.onDidDismiss();
  }

  // updateData() {
  //   this.prodName = this.trim(this.prodName);
  //   // var path = this.url + '/menuList/' + this.storeId + '/' + this.prodName;
  //   var path = this.url + '/menuList/id/' + this.storeId + '/' + this.prodId;
  //   var body: Object = {
  //     'updateField': 1
  //   };
  //   this.fetchURL('patch', path, body)
  //     .then(res => {
  //     }).catch(e => { console.log('httpClient_error', e); });
  // }

  //======================================================================================


  pickerImages() {
    this.presentLoading(3000, '讀取中...')
    // this.presentToast('未啟用');
    if (this.prodName) {
      var options = { maximumImagesCount: 1, quality: 10 };
      this.imagePicker.getPictures(options).then(
        results => {
          for (var i = 0; i < results.length; i++) {
            this.files = results[i];
            this.cropImage(results[i]);
          }
        },
        err => {
          console.log(err);
        });
    } else {
      this.presentToast('輸入品名');
    } /**/
  }

  cropImage(imgPath) {
    this.crop.crop(imgPath, {
      quality: 5, targetHeight: 400,
      targetWidth: 400,
    }).then(
      newPath => {
        if (this.prodId) {
          this.showCroppedImage(newPath.split('?')[0])
        } else {
          this.checkProdName(this.prodName).then(v => {
            var path = this.url + '/menuList';
            var body: Object = {
              'storeId': this.storeId,
              'className': this.className,
              'prodName': this.prodName,
              'descript': this.descript,
              'updateField': 1
            };
            this.fetchURL('post', path, body)
              .then(data => {
                console.log(data);
                this.prodId = data.toString();
                this.page = 'edit';
                this.showCroppedImage(newPath.split('?')[0])
              }).catch(e => { });
          });
        }
      },
      error => { console.log('Error cropping image' + error); });
  }
  files
  showCroppedImage(ImagePath) {
    var splitPath = ImagePath.split('/');
    var imageName = splitPath[splitPath.length - 1];
    var filePath = ImagePath.split(imageName)[0];
    //const randomId = Math.random().toString(36).substring(2, 8); console.log('randomId', randomId);
    // console.log('showCroppedImage', filePath);
    this.loading.create({ message: '壓縮中...' }).then((response) => {
      response.present();
      this.file.readAsDataURL(filePath, imageName).then(
        base64 => {
          // var aa = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/4gIoSUNDX1BST0ZJTEUAAQEAAAIYAAAAAAQwAABtbnRyUkdCIFhZWiAAAAAAAAAAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAAHRyWFlaAAABZAAAABRnWFlaAAABeAAAABRiWFlaAAABjAAAABRyVFJDAAABoAAAAChnVFJDAAABoAAAAChiVFJDAAABoAAAACh3dHB0AAAByAAAABRjcHJ0AAAB3AAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAFgAAAAcAHMAUgBHAEIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFhZWiAAAAAAAABvogAAOPUAAAOQWFlaIAAAAAAAAGKZAAC3hQAAGNpYWVogAAAAAAAAJKAAAA+EAAC2z3BhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABYWVogAAAAAAAA9tYAAQAAAADTLW1sdWMAAAAAAAAAAQAAAAxlblVTAAAAIAAAABwARwBvAG8AZwBsAGUAIABJAG4AYwAuACAAMgAwADEANv/bAEMAAwICAgICAwICAgMDAwMEBgQEBAQECAYGBQYJCAoKCQgJCQoMDwwKCw4LCQkNEQ0ODxAQERAKDBITEhATDxAQEP/bAEMBAwMDBAMECAQECBALCQsQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEP/AABEIAAoAyAMBIgACEQEDEQH/xAAVAAEBAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/xAAUAQEAAAAAAAAAAAAAAAAAAAAA/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8AlUAAAAAAAAAAAAAAAAAAAAAAAAAD/9k=';
          // console.log('base64', base64);
          this.showImageSrc = base64;
          this.changeRef.detectChanges();
          this.compressImage(base64).then(blob => {//console.log(arrayBuffer);//console.log('uploadImage_then');
            const formData = new FormData();// 新增 formData//console.log('ready new FormData');
            formData.append('picture', blob, imageName);//{ uri: file, name: imageName, type: 'image/jpeg' });//console.log('ready formData');
            this.httpClient.post(this.url + '/upload/params/' + this.storeId + '/' + this.prodId, formData)//, option)
              .subscribe(res => {
                console.log('post done');
                this.loading.dismiss().then(() => { this.presentToast(res['message']);/*this.presentToast('壓縮成功');console.log(res);*/ }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
              }, error => {
                this.loading.dismiss().then(res => { this.presentToast('上傳失敗，檔案過大');/*this.presentToast('壓縮成功');console.log(res);*/ }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
                //reject(error);// MulterError: File too large
                //。請傳3MB以內大小。')
                console.log('err', JSON.stringify(error));
              });
          }).catch(e => {
            console.log('encodeImageUri', e);
            this.loading.dismiss().then(res => { this.presentToast('壓縮失敗，檔案過大')/*console.log(res);*/ }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
          });
        },
        error => { alert('Error in showing image' + error); });
    });

  }

  compressImage(base64) {
    // console.log('Before_', base64);
    return new Promise<any>((resolve, reject) => {

      this.encodeImageUri(base64).then(image64 => {
        // console.log('After_', image64);
        //var base64 = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/4gIoSUNDX1BST0ZJTEUAAQEAAAIYAAAAAAQwAABtbnRyUkdCIFhZWiAAAAAAAAAAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAAHRyWFlaAAABZAAAABRnWFlaAAABeAAAABRiWFlaAAABjAAAABRyVFJDAAABoAAAAChnVFJDAAABoAAAAChiVFJDAAABoAAAACh3dHB0AAAByAAAABRjcHJ0AAAB3AAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAFgAAAAcAHMAUgBHAEIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFhZWiAAAAAAAABvogAAOPUAAAOQWFlaIAAAAAAAAGKZAAC3hQAAGNpYWVogAAAAAAAAJKAAAA+EAAC2z3BhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABYWVogAAAAAAAA9tYAAQAAAADTLW1sdWMAAAAAAAAAAQAAAAxlblVTAAAAIAAAABwARwBvAG8AZwBsAGUAIABJAG4AYwAuACAAMgAwADEANv/bAEMAAwICAgICAwICAgMDAwMEBgQEBAQECAYGBQYJCAoKCQgJCQoMDwwKCw4LCQkNEQ0ODxAQERAKDBITEhATDxAQEP/bAEMBAwMDBAMECAQECBALCQsQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEP/AABEIAAoAyAMBIgACEQEDEQH/xAAVAAEBAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/xAAUAQEAAAAAAAAAAAAAAAAAAAAA/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8AlUAAAAAAAAAAAAAAAAAAAAAAAAAD/9k=';
        const contentType = image64.split(',')[0].split(':')[1].split(';')[0];//'image/png';
        const b64Data = image64.split(',')[1];//'iVBORw0KGgoAAAANSUhEUgAAAAUAAAAFCAYAAACNbyblAAAAHElEQVQI12P4//8/w38GIAXDIBKE0DHxgljNBAAO9TXL0Y4OHwAAAABJRU5ErkJggg==';  
        const b64toBlob = (b64Data, contentType = 'image/jpeg', sliceSize = 512) => {
          const byteCharacters = atob(b64Data);
          const byteArrays = [];
          for (let offset = 0; offset < byteCharacters.length; offset += sliceSize) {
            const slice = byteCharacters.slice(offset, offset + sliceSize);
            const byteNumbers = new Array(slice.length);
            for (let i = 0; i < slice.length; i++) {
              byteNumbers[i] = slice.charCodeAt(i);
              // console.log('byteNumbers', byteNumbers)
            }
            const byteArray = new Uint8Array(byteNumbers);
            //console.log('byteArray', byteArray)
            byteArrays.push(byteArray);
          }
          //console.log('byteArrays', byteArrays)
          const blob = new Blob(byteArrays, { type: contentType });
          // console.log('blob_arrayBuffer', blob.toString())
          // return blob;
          return blob;
        }
        //const arr = b64toBlob(base64)
        // console.log('b64toBlob', arr);
        // this.files = arr + '/n' + new Blob(arr, { type: 'image/png' });
        resolve(b64toBlob(b64Data));
      }).catch(e => {
        reject(e);
      })
    });
  }


  encodeImageUri(imageUri) {
    return new Promise<string>((resolve, reject) => {
      console.log('encodeImageUri');
      var c = document.createElement('canvas');
      var ctx = c.getContext("2d");
      var image = new Image();
      image.onload = function () {
        let aux: any = this;
        let maxWidth = 400, maxHeight = 400; // 目标尺寸
        let originWidth = aux.width;
        let originHeight = aux.height;
        let targetWidth = originWidth, targetHeight = originHeight;
        console.log(targetWidth, targetHeight);
        // 图片尺寸超过400x400的限制
        if (originWidth > maxWidth || originHeight > maxHeight) {
          if (originWidth / originHeight > maxWidth / maxHeight) {// 更宽，按照宽度限定尺寸
            targetWidth = maxWidth;
            targetHeight = Math.round(maxWidth * (originHeight / originWidth));
          } else {
            targetHeight = maxHeight;
            targetWidth = Math.round(maxHeight * (originWidth / originHeight));
          }
        }
        c.width = targetWidth//aux.width; Math.round(maxWidth * (originHeight / originWidth));
        c.height = targetHeight//aux.height; Math.round(maxHeight * (originWidth / originHeight));
        console.log(c.width, c.height);
        ctx.clearRect(0, 0, targetWidth, targetHeight);
        ctx.drawImage(image, 0, 0, targetWidth, targetHeight);
        var dataURL = c.toDataURL("image/jpeg");
        resolve(dataURL);
      }
      image.onerror = function (e) {
        reject(e);
      }
      image.src = imageUri;
    });
  }


  async deleteImages() {
    const alert = await this.alertController.create({
      header: '確認刪除照片？',
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { /*console.log('Confirm Cancel'); */ }
        }, {
          text: '確定', handler: data => {
            this.fetchURL('patch', this.url + '/menuList/id/' + this.storeId + '/' + this.prodId, { picture: null })
              .then(res => {
                this.showImageSrc = false;
                this.changeRef.detectChanges();
              }).catch(e => { this.presentToast('網路不穩，請重新再試') });
          }
        }
      ]
    });
    await alert.present();
  }
  //====================================fetchURL====================================================
  fetchURL(method: string, path: string, body: Object) {
    var option = { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) };
    var proxy = '';//'https://cors-anywhere.herokuapp.com/';
    if (method == 'get') {
      return new Promise<Object>((resolve, reject) => {
        this.httpClient.get(proxy + path)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
      });
    } else if (method == 'post') {
      return new Promise<Object>((resolve, reject) => {
        this.httpClient.post(proxy + path, body, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
      });
    } else if (method == 'patch') {
      return new Promise<Object>((resolve, reject) => {
        this.httpClient.patch(proxy + path, body, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
      });
    } else if (method == 'delete') {
      return new Promise<Object>((resolve, reject) => {
        this.httpClient.delete(proxy + path, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
      });
    } else { alert('method不屬於其中'); }
  }

  //======================================================================================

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
    this.navCtrl.back();
  }


  doRefresh(event) {
    this.initData();
    setTimeout(() => {
      event.target.complete();
    }, 2000);
  }


}
