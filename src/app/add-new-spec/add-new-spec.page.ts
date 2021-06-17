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
    private imagePicker: ImagePicker, private crop: Crop, private file: File,
    private navStorage: NativeStorage, private http: HTTP, private httpClient: HttpClient
    , private changeRef: ChangeDetectorRef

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



  addSpeCard;

  speClass;
  specType = '選填';
  required = false;
  optional = true;

  ngOnInit() { }
  ionViewWillLeave() {
    console.log('ionViewWillLeave');
    this.navStorage.setItem('nowUser', {
      storeId: this.storeId,
      nowUser: this.storeId,
      lastPage: 'addNewSpec',
      status: 'logged_in',
      identity: 'store',
      className: this.className,
      prodName: this.prodName
    });
  }
  ionViewWillEnter() {
    console.log('ionViewWillEnter');
    this.navStorage.getItem('nowUser').then(
      data => {
        console.log(data);
        this.storeId = data['nowUser'];
        this.status = data['status'];
        this.identity = data['identity'];
        //============================================
        this.initData();
        //============================================
      }, error => {
        console.log(error);
        this.identity = 'store';
        this.storeId = 'store111';
        this.initData();
        //
        /*      
  this.lastPage = 'editSpec';this.router.navigateByUrl('/login'); console.log('goToLogin');
     */ });
  }

  initData() {
    this.className = this.route.snapshot.paramMap.get('className');
    this.prodName = this.route.snapshot.paramMap.get('itemName');
    if (this.prodName) { this.page = 'edit'; } else { this.page = 'addProd'; }
    // addProd:  /className  edit:  /className/prodName
    this.getProd();
  }

  getProd() {
    console.log('getProd');
    var prodNameList = [];
    var path = this.url + '/menuList/' + this.storeId;

    this.http.get(path, {}, {})
      .then(res => {
        var data = Object.values(JSON.parse(res.data));
        data.forEach(prod => {
          prodNameList.push(prod['prodName']);
        });
        console.log(prodNameList);
        this.prodNameList = prodNameList;
        if (this.prodName) {
          this.page = 'edit';
          // this.getImageSrc();
          this.getProdDetail();
        } else {
          this.page = 'addProd';
          this.descript = '';
        }
        console.log('then', res);
      }).catch(e => {
        this.http_client('get', path, {})
          .then(res => {
            console.log(path, res);
            Object.values(res).forEach(prod => {
              prodNameList.push(prod['prodName']);
            });
            this.prodNameList = prodNameList;
            if (this.prodName) {
              this.page = 'edit';
              //this.getImageSrc();
              this.getProdDetail();
            } else {
              this.page = 'addProd';
              this.descript = '';
            }
          }).catch(e => { console.log('httpClient_error', e); });
      });
  }

  get_specifyList() {
    return new Promise<object>((resolve, reject) => {
      this.http.get(this.url + '/specifyList/' + this.storeId, {}, {})
        .then(res => {
          var data = Object.values(JSON.parse(res.data));
          data.forEach(spec => {
            this.specifyList[spec['specName']] = spec;
          });
          resolve();
        }).catch(e => {
          this.http_client('get', this.url + '/specifyList/' + this.storeId, {})
            .then(res => {
              //0: {specName: "a1", createTime: "2021-04-20T06:45:17.000Z", price: 100, stopSelling: 0}
              //1: {specName: "a2", createTime: "2021-04-20T06:45:17.000Z", price: 200, stopSelling: 0}
              Object.values(res).forEach(spec => {
                this.specifyList[spec['specName']] = spec;
              });
              resolve();
              console.log('specifyList', this.specifyList);
            }).catch(e => { console.log('httpClient_error', e); });
        });
    });
  }

  getProdDetail() {
    console.log('getProdDetail');
    this.http.get(this.url + '/menuList/' + this.storeId + '/' + this.prodName, {}, {})
      .then(res => {
        var data = Object.values(JSON.parse(res.data));
        var prod = data[0];
        console.log('prod', prod);
        this.minPrice = prod['minPrice'];
        if (prod['descript']) { this.descript = prod['descript']; } else { this.descript = ''; }
      }).catch(e => {
        this.http_client('get', this.url + '/menuList/' + this.storeId + '/' + this.prodName, {})
          .then(res => {
            var prod = res[0];
            console.log('prod', prod);
            if (prod['descript']) { this.descript = prod['descript']; } else { this.descript = ''; }
          }).catch(e => { console.log('httpClient_error', e); });
      });

    this.http.get(this.url + '/speClassList/' + this.storeId + '/' + this.prodName, {}, {})
      .then(res => {
        var data = Object.values(JSON.parse(res.data));
        data.forEach(spec => {
          this.speClassList[spec['speClass']] = spec;
        });
      }).catch(e => {
        this.http_client('get', this.url + '/speClassList/' + this.storeId + '/' + this.prodName, {})
          .then(res => {
            //0: {speClass: "aa11", specType: "選填", createTime: "2021-04-20T07:08:08.000Z"}
            Object.values(res).forEach(spec => {
              this.speClassList[spec['speClass']] = spec;
            });
            console.log('speClassList', this.speClassList);
          }).catch(e => { console.log('httpClient_error', e); });
      });
    this.get_specifyList().then(() => {
      this.http.get(this.url + '/prod_speClass/' + this.storeId + '/' + this.prodName, {}, {})
        .then(res => {
          var data = Object.values(JSON.parse(res.data));
          //this.prod_speClass = data;
          for (const key in data) {
            const item = data[key];
            this.prod_speClass[item['specName']] = item;
            this.prod_speClass[item['specName']]['createTime'] = this.specifyList[item['specName']]['createTime'];
          }
        }).catch(e => {
          this.http_client('get', this.url + '/prod_speClass/' + this.storeId + '/' + this.prodName, {})
            .then(res => {
              //0: {specName: "a1", speClass: "aa11"}
              //this.prod_speClass = res;
              for (const key in res) {
                const item = res[key];
                this.prod_speClass[item['specName']] = item;
                this.prod_speClass[item['specName']]['createTime'] = this.specifyList[item['specName']]['createTime'];
              }
              console.log('prod_speClass', this.prod_speClass);
            }).catch(e => { console.log('httpClient_error', e); });
        });
    });
    this.http.get(this.url + '/prod_specify/' + this.storeId + '/' + this.prodName, {}, {})
      .then(res => {
        var data = Object.values(JSON.parse(res.data));
        data.forEach(spec => {
          this.prod_specify[spec['specName']] = spec;
        });
      }).catch(e => {
        this.http_client('get', this.url + '/prod_specify/' + this.storeId + '/' + this.prodName, {})
          .then(res => {
            //0: {specName: "21", stopSelling: 0, createTime: "2021-04-17T07:12:02.000Z", price: 99}
            Object.values(res).forEach(spec => {
              this.prod_specify[spec['specName']] = spec;
            });
            console.log('prod_specify', this.prod_specify);
          }).catch(e => { console.log('httpClient_error', e); });
      });
    this.changeRef.detectChanges();
  }


  //======================================================================================
  async addSpec(itemSpeClass) {
    console.log(itemSpeClass, this.prodName);
    if (this.prodName) {
      const alert = await this.alertController.create({
        header: '新增細項',
        inputs: [
          { name: 'specName', type: 'text', placeholder: '大杯' },
          { name: 'price', type: 'tel', placeholder: '價格' },
        ],
        buttons: [
          {
            text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { /*console.log('Confirm Cancel'); */ }
          }, {
            text: '確定', handler: data => {
              var createTime = moment().format('YYYY-MM-DDTHH:mm:ss');
              if (!data.price) { if (itemSpeClass == '價格') { data.price = 1 } else { data.price = 0; } }

              var path = this.url + '/prod_specify';
              var newSpec = {};
              if (itemSpeClass == '價格') {
                newSpec = {
                  'storeId': this.storeId,
                  'prodName': this.prodName,
                  'specName': data.specName,
                  'price': parseInt(data.price),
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
              var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
              this.http.post(path, newSpec, headers)
                .then(res => {
                  var data = Object.values(JSON.parse(res.data));
                  this.updateData();
                }).catch(e => {
                  this.http_client('post', path, newSpec)
                    .then(res => {
                      console.log(path, res);
                      this.updateData();
                    }).catch(e => { console.log('httpClient_error', e); });
                });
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
    console.log(oldSpec);
    var specName = oldSpec['specName'];
    var spec;
    if (oldSpec.hasOwnProperty('speClass')) {
      spec = this.specifyList[specName];
    } else {
      spec = oldSpec;
    }
    console.log('spec', spec);
    const alert = await this.alertController.create({
      header: specName,
      inputs: [
        { name: 'price', type: 'tel', placeholder: '價格', value: spec['price'] }
      ],
      buttons: [
        {
          text: '確定', cssClass: 'secondary', handler: data => {
            spec['price'] = parseInt(data.price);

            if (oldSpec.hasOwnProperty('speClass')) {
              this.specifyList[specName]['price'] = spec['price'];
              var path = this.url + '/specifyList/' + this.storeId + '/' + specName;
            } else {
              this.prod_specify[specName]['price'] = spec['price'];
              var path = this.url + '/prod_specify/' + this.storeId + '/' + this.prodName + '/' + specName;
            }
            var body: Object = {
              'price': spec['price']
            }
            var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
            this.http.patch(path, body, headers)
              .then(res => {
                var data = Object.values(JSON.parse(res.data));
                this.updateData();
              }).catch(e => {
                this.http_client('patch', path, body)
                  .then(res => {
                    console.log(path, res);
                    this.updateData();
                  }).catch(e => { console.log('httpClient_error', e); });
              });
          }
        }, {
          text: '刪除', handler: data => {
            console.log(spec);
            this.deleteSpec(spec);
          }
        }, {
          text: '售完/開賣', handler: data => {
            console.log('spec', spec);
            if (spec['stopSelling'] == 0) { spec['stopSelling'] = 1; } else { spec['stopSelling'] = 0; }

            if (oldSpec.hasOwnProperty('speClass')) {
              this.specifyList[specName]['stopSelling'] = spec['stopSelling'];
              var path = this.url + '/specifyList/' + this.storeId + '/' + specName;
            } else {
              this.prod_specify[specName]['stopSelling'] = spec['stopSelling'];
              var path = this.url + '/prod_specify/' + this.storeId + '/' + this.prodName + '/' + specName;
            }
            var body: Object = {
              'stopSelling': spec['stopSelling']
            }
            var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
            this.http.patch(path, body, headers)
              .then(res => {
                var data = Object.values(JSON.parse(res.data));
              }).catch(e => {
                this.http_client('patch', path, body)
                  .then(res => {
                    console.log(path, res);
                  }).catch(e => { console.log('httpClient_error', e); });
              });
          }
        }, { text: '取消', role: 'cancel', handler: () => { console.log('Cancel', oldSpec); } }
      ]
    });
    await alert.present();
  }

  deleteSpec(oldSpec) {
    console.log(oldSpec);

    if (oldSpec.hasOwnProperty('speClass')) {
      delete this.specifyList[oldSpec['specName']];
      var path = this.url + '/specifyList/' + this.storeId + '/' + oldSpec['specName'];
    } else {
      delete this.prod_specify[oldSpec['specName']];
      var path = this.url + '/prod_specify/' + this.storeId + '/' + this.prodName + '/' + oldSpec['specName'];
    }
    var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
    this.http.delete(path, {}, headers)
      .then(res => {
        var data = Object.values(JSON.parse(res.data));
        this.updateData();
      }).catch(e => {
        this.http_client('delete', path, {})
          .then(res => {
            console.log(path, res);
            this.updateData();
          }).catch(e => { console.log('httpClient_error', e); });
      });
  }
  //=================================================================
  goToEditSpec(oldSpeClass) {
    console.log(this.page);
    if (this.prodName) {
      if (this.page == 'addProd') {
        var path = this.url + '/menuList';
        var body: Object = {
          'storeId': this.storeId,
          'className': this.className,
          'prodName': this.prodName,
          'descript': this.descript,
          'updateField': 1
        }
        var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
        this.http.post(path, body, headers)
          .then(res => {
            var data = Object.values(JSON.parse(res.data));
            this.router.navigateByUrl('/editSpec/' + oldSpeClass + '/' + this.prodName);
          }).catch(e => {
            this.http_client('post', path, body)
              .then(res => {
                console.log(path, res);
                this.router.navigateByUrl('/editSpec/' + oldSpeClass + '/' + this.prodName);
              }).catch(e => { console.log('httpClient_error', e); });
          });

      } else {
        var path = this.url + '/menuList/' + this.storeId + '/' + this.prodName;
        var body: Object = {
          'descript': this.descript,
          'updateField': 1
        };
        var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
        this.http.patch(path, body, headers)
          .then(res => {
            var data = Object.values(JSON.parse(res.data));
            this.router.navigateByUrl('/editSpec/' + oldSpeClass + '/' + this.prodName);
          }).catch(e => {
            this.http_client('patch', path, body)
              .then(res => {
                console.log(path, res);
                this.router.navigateByUrl('/editSpec/' + oldSpeClass + '/' + this.prodName);
              }).catch(e => { console.log('httpClient_error', e); });
          });
      }
    } else {
      this.presentToast('請輸入商品名稱');
    }

  }

  addSpeClass() {
    if (this.speClass) {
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
        var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
        this.http.post(path, body, headers)
          .then(res => {
            var data = Object.values(JSON.parse(res.data));
            this.speClassList[this.speClass] = {
              speClass: this.speClass,
              createTime: parseInt(createTime),
              specType: this.specType
            };
            this.updateData();
            this.presentAddSpeCard();
          }).catch(e => {
            this.http_client('post', path, body)
              .then(res => {
                console.log(path, res);
                this.speClassList[this.speClass] = {
                  speClass: this.speClass,
                  createTime: parseInt(createTime),
                  specType: this.specType
                };
                this.updateData();
                console.log(this.speClassList);
                this.presentAddSpeCard();
              }).catch(e => { console.log('httpClient_error', e); });
          });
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
            var path = this.url + '/speClassList/' + this.storeId + '/' + this.prodName + '/' + speClassName;
            var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
            this.http.delete(path, {}, headers)
              .then(res => {
                delete this.speClassList[speClassName];
                var data = Object.values(JSON.parse(res.data));
                var path = this.url + '/prod_speClass/' + this.storeId + '/' + this.prodName + '/' + speClassName;
                this.http.delete(path, {}, headers)
                  .then(async res => {
                    var data = Object.values(JSON.parse(res.data));
                    var that = this;
                    function delete_prod_SpeClass() {
                      for (const key in that.prod_speClass) {
                        const name_Class = that.prod_speClass[key];
                        if (name_Class['speClass'] == speClassName) {
                          delete that.prod_speClass[name_Class['specName']];
                        }
                      }
                    }
                    await delete_prod_SpeClass();
                    this.presentToast('已刪除');
                    this.updateData();
                    this.changeRef.detectChanges();
                  }).catch(e => { });
              }).catch(e => {
                this.http_client('delete', path, {})
                  .then(res => {
                    delete this.speClassList[speClassName];
                    var path = this.url + '/prod_speClass/' + this.storeId + '/' + this.prodName + '/' + speClassName;
                    this.http_client('delete', path, {})
                      .then(async res => {
                        console.log(this.prod_speClass);
                        var that = this;
                        function delete_prod_SpeClass() {
                          for (const key in that.prod_speClass) {
                            const name_Class = that.prod_speClass[key];
                            if (name_Class['speClass'] == speClassName) {
                              delete that.prod_speClass[name_Class['specName']];
                            }
                          }
                        }/*
                        function delete_prod_SpeClass() {
                          for (let i = 0; i < that.prod_speClass.length; i++) {
                            const spec = that.prod_speClass[i];
                            if (spec['speClass'] == speClassName) {
                              that.prod_speClass.splice(i, 1);
                            }
                          }
                        }*/
                        await delete_prod_SpeClass();
                        this.presentToast('已刪除');
                        this.updateData();
                        this.changeRef.detectChanges();
                      }).catch(e => { console.log('httpClient_error', e); });
                  }).catch(e => { console.log('httpClient_error', e); });
              });

          }
        }
      ]
    });
    await alert.present();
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

  //======================================================================================

  //======================================================================================


  async cancelProd() {
    const alert = await this.alertController.create({
      header: '放棄編輯此商品？',
      buttons: [
        { text: '繼續編輯', role: 'cancel', handler: () => { console.log('Cancel'); } },
        {
          text: '離開', cssClass: 'secondary', handler: data => {
            this.checkSpec('saveProd').then(() => {
              this.updateData();
              this.router.navigateByUrl('/tabs/(menu:menu)');
            }).catch(e => {
              if (e['type'] == '至少一組細項') {
                var classList = e['error'];
                console.log(classList);
                if (classList) {
                  for (const key in classList) {
                    if (classList[key]) { } else {
                      console.log(key);
                      var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
                      var path = this.url + '/speClassList/' + this.storeId + '/' + this.prodName + '/' + key
                      this.http.delete(path, {}, headers)
                        .then(res => {
                          var data = Object.values(JSON.parse(res.data));
                          this.updateData();
                          this.router.navigateByUrl('/tabs/(menu:menu)');
                        }).catch(e => {
                          this.http_client('delete', path, {})
                            .then(res => {
                              console.log(path, res);
                              this.updateData();
                              this.router.navigateByUrl('/tabs/(menu:menu)');
                            }).catch(e => { console.log('httpClient_error', e); });
                        });
                    }
                  }
                }
              } else if (e['type'] == '輸入價格') {
                var path = this.url + '/menuList/' + this.storeId + '/' + this.prodName
                var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
                this.http.delete(path, {}, headers)
                  .then(res => {
                    var data = Object.values(JSON.parse(res.data));
                  }).catch(e => {
                    this.http_client('delete', path, {})
                      .then(res => {
                      }).catch(e => { console.log('httpClient_error', e); });
                  });
                this.router.navigateByUrl('/tabs/(menu:menu)');
              } else {
                this.router.navigateByUrl('/tabs/(menu:menu)');
              }
            })
          }
        }
      ]
    });
    await alert.present();
  }


  async checkSpec(type) {
    return new Promise<object>((resolve, reject) => {
      if (type == 'saveProd') {
        if (this.prodName) {
          var classList = {};
          for (const key in this.speClassList) {
            console.log(key);
            classList[key] = false;
          } console.log(classList);
          for (const key in this.prod_speClass) {
            const element = this.prod_speClass[key];
            console.log(element);
            if (classList[element['speClass']]) { } else {
              classList[element['speClass']] = true;
            }
          } console.log(classList);
          var checkClass = Object.values(classList).every(classItem => {
            return Boolean(classItem);
          });
          console.log(checkClass);

          if (Object.values(this.prod_specify).length) {
            if (checkClass) {
              if (this.showImageSrc) { this.uploadImage(this.showImageSrc); }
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
            this.presentAddSpeCard();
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
          var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
          this.http.post(path, body, headers)
            .then(res => {
              var data = Object.values(JSON.parse(res.data));
              this.presentToast('已保存');
              this.checkMinPrice();
            }).catch(e => {
              this.http_client('post', path, body)
                .then(res => {
                  console.log(path, res);
                  this.presentToast('已保存');
                  this.checkMinPrice();
                }).catch(e => { console.log('httpClient_error', e); });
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
  //======================================================================================


  checkProdName(prodName) {
    return new Promise<object>((resolve, reject) => {
      if (prodName == '') {
        reject();
        this.presentToast('輸入商品名稱');
      } else {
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
  checkMinPrice() {
    console.log('checkMinPrice');
    //  if (this.prodName) {
    var spec = this.prod_specify;
    var minPrice;
    Object.values(spec).forEach(spec => {
      var now = spec['price'];
      if (!minPrice) { minPrice = now; }
      if (now < minPrice) { minPrice = now; }
      console.log(now, minPrice);
    });
    if (this.minPrice != minPrice) {
      console.log(this.minPrice, minPrice);

      var path = this.url + '/menuList/' + this.storeId + '/' + this.prodName;
      var body: Object = {
        'minPrice': parseInt(minPrice),
        'descript': this.descript,
        'updateField': 1
      };
      var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
      this.http.patch(path, body, headers)
        .then(res => {
          var data = Object.values(JSON.parse(res.data));
          this.router.navigateByUrl('/tabs/(menu:menu)');
        }).catch(e => {
          this.http_client('patch', path, body)
            .then(res => {
              this.router.navigateByUrl('/tabs/(menu:menu)');
            }).catch(e => { console.log('httpClient_error', e); });
        });
    } else {
      this.router.navigateByUrl('/tabs/(menu:menu)');
    }

    //} else { this.checkSpec('backButton');}
  }


  //this.presentLoading();
  async presentLoading(sec) {
    const loading = await this.loading.create({
      cssClass: 'my-custom-class',
      translucent: true,
      message: '上傳中.....',
      duration: sec
    });
    await loading.present();
    const { role, data } = await loading.onDidDismiss();
  }

  updateData() {
    var path = this.url + '/menuList/' + this.storeId + '/' + this.prodName;
    var body: Object = {
      'updateField': 1
    };
    var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
    this.http.patch(path, body, headers)
      .then(res => {
        var data = Object.values(JSON.parse(res.data));
      }).catch(e => {
        this.http_client('patch', path, body)
          .then(res => {
          }).catch(e => { console.log('httpClient_error', e); });
      });
  }
  //======================================================================================


  pickerImages() {
    this.presentToast('未啟用');
    /*
    if (this.prodName) {
      var options = { maximumImagesCount: 1, quality: 50 };
      this.imagePicker.getPictures(options).then(
        results => {
          for (var i = 0; i < results.length; i++) {
            this.cropImage(results[i]);
          }
        },
        err => { console.log(err); });
    } else {
      this.presentToast('輸入品名');
    }*/
  }

  cropImage(imgPath) {
    this.crop.crop(imgPath, { quality: 10 }).then(
      newPath => { this.showCroppedImage(newPath.split('?')[0]) },
      error => { console.log('Error cropping image' + error); });
  }
  //croppedImagepath;
  showCroppedImage(ImagePath) {
    var splitPath = ImagePath.split('/');
    var imageName = splitPath[splitPath.length - 1];
    var filePath = ImagePath.split(imageName)[0];
    //const randomId = Math.random().toString(36).substring(2, 8); console.log('randomId', randomId);
    this.file.readAsDataURL(filePath, imageName).then(
      base64 => {
        this.showImageSrc = base64;
        this.uploadImage(base64);
      },
      error => { alert('Error in showing image' + error); });
  }
  uploadImage(imageURI) {
    var that = this;
    this.presentLoading(5000);
    return new Promise<any>((resolve, reject) => {
      var itemDBAddress = this.storeId + '/menuList/' + this.className + '/' + this.prodName;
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
    var itemDBAddress = this.storeId + '/menuList/' + this.className + '/' + this.prodName;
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

  async deleteImages() {
    const alert = await this.alertController.create({
      header: '確認刪除照片？',
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { /*console.log('Confirm Cancel'); */ }
        }, {
          text: '確定', handler: data => {
            var itemDBAddress = this.storeId + '/menuList/' + this.className + '/' + this.prodName;
            /*    this.afStorage.ref(itemDBAddress).delete();
                this.afDB.list(itemDBAddress + '/photo').remove();*/
            this.showImageSrc = false;
          }
        }
      ]
    });
    await alert.present();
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
    this.ngOnInit();
    setTimeout(() => {
      event.target.complete();
    }, 2000);
  }


}
