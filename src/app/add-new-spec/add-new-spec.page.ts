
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
import { FileTransfer, FileUploadOptions, FileTransferObject } from '@awesome-cordova-plugins/file-transfer/ngx';

import { NativeStorage } from '@ionic-native/native-storage/ngx';
import { HTTP } from '@ionic-native/http/ngx';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';

import 'rxjs/add/operator/map'
import { stringify } from 'querystring';

import { ChangeDetectorRef } from '@angular/core';
import { Platform } from '@ionic/angular';
import { e } from '@angular/core/src/render3';
import { async } from '@angular/core/testing';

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
    private imagePicker: ImagePicker, private crop: Crop, private file: File, private transfer: FileTransfer,
    private navStorage: NativeStorage, private http: HTTP, private httpClient: HttpClient,
    private platform: Platform, private changeRef: ChangeDetectorRef// this.changeRef.detectChanges();

  ) { }

  objectValues = Object.values;
  objectKeys = Object.keys;

  orderByTime(prop: string) {
    var spec = Object.values(prop).sort(function (one, two) {
      return one['createTime'] > two['createTime'] ? 1 : -1;
    });
    return spec;
  }
  orderByPrice(prop: string) {
    var spec = Object.values(prop).sort(function (one, two) {
      return one['price'] < two['price'] ? 1 : -1;
    });
    return spec;
  }

  url = 'http://www.freeshops.co:3000';


  page = '';

  storeId;
  status;
  identity;
  lastPage;

  showImageSrc;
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

  ngOnInit() { }
  ionViewWillLeave() {
    console.log('ionViewWillLeave');
    this.navStorage.setItem('shopInfo', {
      storeId: this.storeId,
      nowUser: this.storeId,
      className: this.className,
      lastPage: 'addNewSpec',
      status: 'logged_in',
      identity: 'store'
    });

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
          /* this.identity = 'store';
          this.storeId = 'store111';//'edu4tlbv';//faf3zmd8';//x01f5l4t
          this.className = '純果茶';
          this.prodId = '2097';
          this.initData();

          //      */ this.presentLoading(2000, '網路不穩 請重新嘗試'); this.lastPage = 'editSpec'; this.router.navigateByUrl('/login'); console.log('goToLogin');
        });
    });
  }

  initData() {
    // this.className = this.route.snapshot.paramMap.get('className');
    // this.prodName = this.route.snapshot.paramMap.get('itemName');
    this.prodId = this.route.snapshot.paramMap.get('itemName');

    if (this.prodId) {
      this.page = 'edit'; this.presentLoading(1000, '取得資料中...');


    } else {
      this.page = 'addProd';

    }
    // addProd: /addNewSpec  edit:  /addNewSpec/:prodId
    this.getProd();
  }

  getProd() {
    //console.log('getProd');
    var prodNameList = [];
    var path = this.url + '/menuList/checkProdName/' + this.storeId;

    this.fetchURL('get', path, {})
      .then(data => {  //console.log(data);
        for (const key in data) {
          const prod = data[key];
          prodNameList.push(prod['prodName']);
        }
        console.log(prodNameList);
        this.prodNameList = prodNameList;
        console.log(this.prodId, Boolean(this.prodId))
        if (this.prodId) {
          this.page = 'edit';
          // this.getImageSrc();
          this.getProdDetail().then(prodName => {
            this.prodName = this.trim(prodName);
            console.log(this.prodName);
            Promise.all([this.get_prod_specify(), this.get_speClassList(), this.get_prod_speClass()]).then(() => {
              this.changeRef.detectChanges();
            }).then(v => {
              console.log('ready');
            });
          })
        } else {
          this.page = 'addProd';
          this.descript = '';
          this.get_prod_specify().then(() => {
            this.changeRef.detectChanges();
          })
        }
      }).catch(e => { });
  }
  getProdDetail() {
    return new Promise<string>((resolve, reject) => {//console.log('getProdDetail');
      let path = this.url + '/menuList/id/' + this.storeId + '/' + this.prodId;
      this.fetchURL('get', path, {})
        .then(data => {
          var prod = data[0];
          console.log('prod', prod);
          this.showImageSrc = 'data:image/jpeg;base64,' + prod['picture'];
          this.minPrice = prod['minPrice'];
          if (prod['descript']) { this.descript = prod['descript']; } else { this.descript = ''; }
          resolve(data[0]['prodName']);
        }).catch(e => { });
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
        }).catch(e => { console.log(e); resolve(); });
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
        }).catch(e => { console.log(e); resolve(); });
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
                this.prod_speClass[item['speClass']][item['specName']]['createTime'] = this.specifyList[item['specName']]['createTime'];
              }
              //if(this.prod_speClass[item['speClass']]){this.prod_speClass[item['speClass']]={};}
            }
            //console.log('this.prod_speClass_', this.prod_speClass);
            resolve();
          }).catch(e => { console.log(e); resolve(); });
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
        }).catch(e => { console.log(e); resolve(); });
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
            console.log(this.prod_speClass);
            console.log(this.prod_specify);
            console.log(this.speClassList);
            console.log(this.specifyList);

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
  // oldSpec;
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

        }).catch(e => { console.log('httpClient_error', e); });

    }
  }

  blurOldPrice(spec) {
    console.log(spec);
    if (spec['price'] == this.oldSpecPrice) {
    } else {
      var specName = this.oldSpecName;//console.log(this.prod_specify);
      this.prod_specify[specName]['price'] = spec['price'];
      var path = this.url + '/prod_specify/patchPrice/' + this.storeId;//console.log(path);
      var body: Object = {
        'specName': spec['specName']
        , prodName: this.prodName
        , 'price': parseInt(spec['price'])
      }// console.log(path, body);
      this.fetchURL('post', path, body)
        .then(res => {
          this.oldSpecName = undefined;
          this.oldSpecPrice = undefined;
          //console.log(path, res);

        }).catch(e => { console.log('httpClient_error', e); });
    }
  }

  // blurNewSpec() {
  //   const newSpec = document.getElementById("newSpec");
  //   const newPrice = document.getElementById("newPrice");
  //   newPrice.focus();
  //   console.log('newSpec', newSpec);
  //   console.log('newPrice', newPrice);
  // }

  blurNewPrice() {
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
          console.log('httpClient_error', e);

        });
    } else {
      this.presentToast('請輸入規格名稱');
      const newSpec = document.getElementById("newSpec");
      newSpec.focus();
    }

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
    //console.log(this.page);
    if (this.prodName) {
      this.navStorage.setItem('editSpec', {
        'storeId': this.storeId,
        'oldSpeClass': oldSpeClass,
        'prodName': this.prodName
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
          'specType': this.specType
        }
        this.fetchURL('post', path, body)
          .then(res => {
            //console.log(path, res);
            this.speClassList[this.speClass] = {
              speClass: this.speClass,
              createTime: parseInt(createTime),
              specType: this.specType
            };

            this.presentAddSpeCard(false);
            //console.log(this.speClassList);
          }).catch(e => { console.log('httpClient_error', e); });
      }
    } else {
      this.presentToast('輸入分類名稱');
    }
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
    if (speClass) { this.speClass = speClass; } else { }
    if (this.addSpeCard) {
      this.addSpeCard = false;
      this.speClass = '';
      console.log('關閉SpeCard');
    } else {
      this.addSpeCard = true;
      console.log('打開SpeCard');
    }
  }

  //======================================================================================

  //======================================================================================


  async cancelProd() {
    const alert = await this.alertController.create({
      header: '放棄編輯此商品？',
      buttons: [
        {
          text: '繼續編輯', role: 'cancel', handler: () => { console.log('Cancel'); }
        },
        {
          text: '離開', cssClass: 'secondary', handler: data => {
            this.checkSpec('saveProd').then(() => {
              this.loading.create({ message: '正在保存...' }).then((response) => {
                response.present();

                this.router.navigateByUrl('/tabs/(menu:menu)');
                this.loading.dismiss().then(res => { /*console.log(res);*/ }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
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

  saveProd() {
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
              this.checkMinPrice();
            }).catch(e => { });
        }).catch(e => {
          //console.log(e);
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
    this.loading.create({ message: '正在保存...' }).then((response) => {
      response.present();
      //console.log('checkMinPrice');//  if (this.prodName) {//this.patchAllSpec().then(res => {
      var spec = this.prod_specify;
      var minPrice;
      for (const key in spec) {
        const spe = spec[key];
        var now = spe['price'];
        if (!minPrice) { minPrice = now; }
        if (now < minPrice) { minPrice = now; }
        //console.log(now, minPrice);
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
            this.loading.dismiss().then(res => { this.presentToast('網路不穩請重新嘗試')/*console.log(res);*/ }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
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
            this.loading.dismiss().then(res => { this.presentToast('網路不穩請重新嘗試')/*console.log(res);*/ }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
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
        err => { console.log(err); });
    } else {
      this.presentToast('輸入品名');
    } /**/
  }

  cropImage(imgPath) {
    this.crop.crop(imgPath, {
      quality: 5, targetHeight: 400,
      targetWidth: 400,
    }).then(
      newPath => { this.showCroppedImage(newPath.split('?')[0]) },
      error => { console.log('Error cropping image' + error); });
  }
  files
  showCroppedImage(ImagePath) {
    var splitPath = ImagePath.split('/');
    var imageName = splitPath[splitPath.length - 1];
    var filePath = ImagePath.split(imageName)[0];
    //const randomId = Math.random().toString(36).substring(2, 8); console.log('randomId', randomId);
    console.log('showCroppedImage', filePath);
    this.file.readAsDataURL(filePath, imageName).then(
      base64 => {
        // var aa = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/4gIoSUNDX1BST0ZJTEUAAQEAAAIYAAAAAAQwAABtbnRyUkdCIFhZWiAAAAAAAAAAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAAHRyWFlaAAABZAAAABRnWFlaAAABeAAAABRiWFlaAAABjAAAABRyVFJDAAABoAAAAChnVFJDAAABoAAAAChiVFJDAAABoAAAACh3dHB0AAAByAAAABRjcHJ0AAAB3AAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAFgAAAAcAHMAUgBHAEIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFhZWiAAAAAAAABvogAAOPUAAAOQWFlaIAAAAAAAAGKZAAC3hQAAGNpYWVogAAAAAAAAJKAAAA+EAAC2z3BhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABYWVogAAAAAAAA9tYAAQAAAADTLW1sdWMAAAAAAAAAAQAAAAxlblVTAAAAIAAAABwARwBvAG8AZwBsAGUAIABJAG4AYwAuACAAMgAwADEANv/bAEMAAwICAgICAwICAgMDAwMEBgQEBAQECAYGBQYJCAoKCQgJCQoMDwwKCw4LCQkNEQ0ODxAQERAKDBITEhATDxAQEP/bAEMBAwMDBAMECAQECBALCQsQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEP/AABEIAAoAyAMBIgACEQEDEQH/xAAVAAEBAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/xAAUAQEAAAAAAAAAAAAAAAAAAAAA/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8AlUAAAAAAAAAAAAAAAAAAAAAAAAAD/9k=';
        // console.log('base64', base64);
        this.showImageSrc = base64;
        this.uploadImage(base64).then(url => { console.log(url); })
      },
      error => { alert('Error in showing image' + error); });
    const formData = new FormData();// 新增 formData
    this.file.readAsArrayBuffer(filePath, imageName).then(
      res => {
        //console.log('new Blob file', new Blob([file], { type: 'image/png' }));
        //只上傳fileURL   size: 105  "ZmlsZTovLy92YXIvbW9iaWxlL0NvbnRhaW5lcnMvRGF0YS9BcHBsaWNhdGlvbi9EMjYyNUJEMi0yRDI1LTRCMTYtQTZFOS05ODc3OUY4RDA4MjgvdG1wL2Nkdl9waG90b18xNTcuanBn"
        // console.log('new Blob arraybuffer', new Blob([res], { type: 'image/png' }));
        formData.append('picture', new Blob([res], { type: 'image/png' }), imageName);//{ uri: file, name: imageName, type: 'image/jpeg' });
        this.httpClient.post(this.url + '/upload/params/' + this.storeId + '/' + this.prodId, formData)//, option)
          .subscribe(res => { console.log(res); }, error => {
            //reject(error);
            console.log('err', JSON.stringify(error));
          });
      });
  }

  uploadImage(imageURI) {
    var that = this;
    this.presentLoading(5000, '上傳中.....');
    return new Promise<any>((resolve, reject) => {
      // var itemDBAddress = this.storeId + '/menuList/' + this.className + '/' + this.prodName;
      // var storageRef = this.afStorage.ref(itemDBAddress);
      this.encodeImageUri(imageURI, function (image64) {
        var updateTack //= storageRef.putString(image64, 'data_url');
        updateTack.then(
          snapshot => {
            /*that.progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
              switch (snapshot.state) {
               case firebase.storage.TaskState.PAUSED: console.log('Upload is paused'); break;
               case firebase.storage.TaskState.RUNNING: console.log('Upload is running'); break;
             }*/
            snapshot.ref.getDownloadURL().then(url => {//alert('url: ' + url);
              that.getImageSrc();
              // that.afDB.list(itemDBAddress).set('photo', url);
              resolve(url);
            });
          },
          err => { reject(err); })
      });
    });
  }

  getImageSrc() {
    //var itemDBAddress = this.storeId + '/menuList/' + this.className + '/' + this.prodName;
    /*  this.afStorage.ref(itemDBAddress)
        .getDownloadURL().forEach(url => {
          console.log('url: ', url);
          this.afDB.list(itemDBAddress).set('photo', url);
          this.showImageSrc = url;
        }).catch(err => {
          console.log(err);
          this.showImageSrc = false;
        });*/
  }


  encodeImageUri(imageUri, callback) {
    var c = document.createElement('canvas');
    var ctx = c.getContext("2d");
    var img = new Image();
    img.onload = function () {
      var aux: any = this;
      c.width = aux.width;
      c.height = aux.height;
      ctx.drawImage(img, 0, 0);
      var dataURL = c.toDataURL("image/jpeg");
      callback(dataURL);
    };
    img.src = imageUri;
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
              }).catch(e => { this.presentToast('網路不穩，請重新再試') });
          }
        }
      ]
    });
    await alert.present();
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
          }).catch(e => { reject(e); console.log('httpClient_error', e); });
        //   });
      } else if (method == 'post') {
        //this.http.post(path, body, headers).then(res => {resolve(res.data);}).catch(e => {
        this.http_client('post', path, body)
          .then(res => {
            resolve(res);
          }).catch(e => { reject(e); console.log('httpClient_error', e); });
        //  });
      } else if (method == 'patch') {
        //this.http.patch(path, body, headers).then(res => {resolve(res.data);}).catch(e => {
        this.http_client('patch', path, body)
          .then(res => {
            resolve(res);
          }).catch(e => { reject(e); console.log('httpClient_error', e); });
        //   });
      } else if (method == 'delete') {
        //this.http.delete(path, {}, headers).then(res => {resolve(res.data);}).catch(e => {
        this.http_client('delete', path, {})
          .then(res => {
            resolve(res);
          }).catch(e => { reject(e); console.log('httpClient_error', e); });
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
            }).subscribe(res => { }, error => { reject(error); });
        } catch (error) { console.log('httpClient_error', error); reject(error); }
      });
    } else if (method == 'post') {
      return new Promise<Object>((resolve, reject) => {
        try {
          this.httpClient.post(proxy + path, body, option)
            .map(res => {
              resolve(res);
            }).subscribe(res => { }, error => { reject(error); });
        } catch (error) { console.log('httpClient_error', error); reject(error); }
      });
    } else if (method == 'patch') {
      return new Promise<Object>((resolve, reject) => {
        try {
          this.httpClient.patch(proxy + path, body, option)
            .map(res => {
              resolve(res);
            }).subscribe(res => { }, error => { reject(error); });
        } catch (error) { console.log('httpClient_error', JSON.stringify(error)); reject(error); }
      });
    } else if (method == 'delete') {
      return new Promise<Object>((resolve, reject) => {
        try {
          this.httpClient.delete(proxy + path, option)
            .map(res => {
              resolve(res);
            }).subscribe(res => { }, error => { reject(error); });
        } catch (error) { console.log('httpClient_error', error); reject(error); }
      });
    } else {

    }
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
    this.navCtrl.goBack();
  }


  doRefresh(event) {
    this.initData();
    setTimeout(() => {
      event.target.complete();
    }, 2000);
  }


}
