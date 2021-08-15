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

  ) { }
  ngOnInit() {
  }

  objectValues = Object.values;
  objectKeys = Object.keys;

  orderByTime(prop: string) {
    //  console.log(prop);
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

  ionViewWillEnter() {

    this.navStorage.getItem('shopInfo').then(
      data => {
        console.log(data);
        this.storeId = data['nowUser'];
        this.status = data['status'];
        this.identity = data['identity'];
        this.className = data['className'];
        this.initData();
      }, error => {
        console.log(error);
       /**/ this.storeId = 'store111';
        this.initData();
        //this.router.navigateByUrl('/login'); console.log('goToLogin');
      });
    console.log('ionViewWillEnter');
  }
  initData() {
    this.speClass = this.route.snapshot.paramMap.get('oldSpeClass'); console.log(this.speClass);
    this.prodName = this.route.snapshot.paramMap.get('prodName'); console.log(this.prodName);

    var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
    this.http.get(this.url + '/specifyList/' + this.storeId, {}, headers)
      .then(res => {
        var data = Object.values(JSON.parse(res.data));
        console.log('specifyList', data);
        //0: {specName: "a1", createTime: "2021-04-20T06:45:17.000Z", price: 100, stopSelling: 0}
        //1: {specName: "a2", createTime: "2021-04-20T06:45:17.000Z", price: 200, stopSelling: 0}
        data.forEach(spec => {
          this.specifyList[spec['specName']] = spec;
        });
      }).catch(e => {
        this.http_client('get', this.url + '/specifyList/' + this.storeId, {})
          .then(res => {
            console.log('specifyList', res);
            //0: {specName: "a1", createTime: "2021-04-20T06:45:17.000Z", price: 100, stopSelling: 0}
            //1: {specName: "a2", createTime: "2021-04-20T06:45:17.000Z", price: 200, stopSelling: 0}
            Object.values(res).forEach(spec => {
              this.specifyList[spec['specName']] = spec;
            });
          }).catch(e => { console.log('httpClient_error', e); });
      });

    this.http.get(this.url + '/prod_speClass/' + this.storeId + '/' + this.prodName, {}, {})
      .then(res => {
        var data = Object.values(JSON.parse(res.data));
        for (const key in data) {
          const item = data[key];
          if (this.speClass == item['speClass']) {
            this.DB_bag[item['specName']] = item;
            this.bag[item['specName']] = item;
          }
        }
      }).catch(e => {
        this.http_client('get', this.url + '/prod_speClass/' + this.storeId + '/' + this.prodName, {})
          .then(res => {
            console.log('prod_speClass', res);
            //0: {specName: "a1", speClass: "aa11"}
            for (const key in res) {
              const item = res[key];
              if (this.speClass == item['speClass']) {
                this.DB_bag[item['specName']] = item;
                this.bag[item['specName']] = item;
              }
              console.log(this.DB_bag, this.bag);
            }
          }).catch(e => { console.log('httpClient_error', e); });
      });
  }

  editSpeClass() {
    this.delete_oldSpeClass().then(v => {
      for (let i = 0; i < Object.values(this.bag).length; i++) {
        const item = Object.values(this.bag)[i];
        var body: Object = {
          'storeId': this.storeId,
          'prodName': this.prodName,
          'speClass': this.speClass,
          'specName': item['specName']
        };
        console.log(body);
        this.add_speClass(body).then(v => {
          console.log(i, 'add_speClass'); i++;
          if (i == Object.values(this.bag).length) {
            this.updateData();
            this.goBack();
          }
        }).catch(e => { console.log(i); });
      }
    }).catch(e => { console.log('catch', e); });
  }

  add_speClass(body) {
    return new Promise<any>((resolve, rejects) => {
      var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
      var path = this.url + '/prod_speClass';
      this.http.post(path, body, headers)
        .then(res => {
          var data = Object.values(JSON.parse(res.data));
          resolve();
        }).catch(e => {
          this.http_client('post', path, body)
            .then(res => {
              resolve();
            }).catch(e => { console.log('httpClient_error', e); });
        });
    });
  }

  delete_oldSpeClass() {
    return new Promise<any>((resolve, rejects) => {
      if (Object.values(this.bag).length != 0) {
        if (Object.values(this.DB_bag).length != 0) {
          var path = this.url + '/prod_speClass/' + this.storeId + '/' + this.prodName + '/' + this.speClass;
          var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
          this.http.delete(path, {}, headers)
            .then(res => {
              var data = Object.values(JSON.parse(res.data));
              resolve();
            }).catch(e => {
              this.http_client('delete', path, {})
                .then(res => {
                  resolve();
                }).catch(e => { console.log('httpClient_error', e); });
            });
        }
        else {
          resolve();
        }
      } else {
        this.presentToast('未選擇！');
        rejects();
      }
    });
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

            this.specifyList[specName]['price'] = spec['price'];
            var path = this.url + '/specifyList/' + this.storeId + '/' + specName;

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

            this.specifyList[specName]['stopSelling'] = spec['stopSelling'];
            var path = this.url + '/specifyList/' + this.storeId + '/' + specName;

            var body: Object = {
              'stopSelling': spec['stopSelling']
            }

            this.fetchURL('patch', path, body)
              .then(res => {
                console.log(path, res);
                this.updateData();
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

            delete this.specifyList[oldSpec['specName']];
            var path = this.url + '/specifyList/' + this.storeId + '/' + oldSpec['specName'];
            this.fetchURL('delete', path, {})
              .then(res => {
                console.log(path, res);
                this.updateData();
              }).catch(e => { console.log('httpClient_error', e); });

            this.fetchURL('delete', this.url + '/prod_speClass/delete/spec/' + this.storeId + '/' + oldSpec['specName'], {})
              .then(res => {
                console.log(path, res);
              }).catch(e => { console.log('httpClient_error', e); });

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

    this.navStorage.setItem('shopInfo', {
      storeId: this.storeId,
      nowUser: this.storeId,
      className: this.className,
      lastPage: 'editSpec',
      status: 'logged_in',
      identity: 'store'
    }).then(() => {
      //this.presentToast('editSpec');
    })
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
    this.router.navigateByUrl('/addNewSpec/' + this.className + '/' + this.prodName);
  }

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
  //======================================================================================

}
