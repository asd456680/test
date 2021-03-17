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
import { ImagePicker } from '@ionic-native/image-picker/ngx';
import { Crop } from '@ionic-native/crop/ngx';
import { File } from '@ionic-native/file/ngx';

@Component({
  selector: 'app-edit-spec',
  templateUrl: './edit-spec.page.html',
  styleUrls: ['./edit-spec.page.scss'],
})
export class EditSpecPage implements OnInit {

  constructor(public navCtrl: NavController,
    public toastController: ToastController, public alertController: AlertController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth, private afStorage: AngularFireStorage,
    private route: ActivatedRoute, private router: Router, public actionSheetController: ActionSheetController
    , private imagePicker: ImagePicker, private crop: Crop, private file: File, public loadingController: LoadingController
  ) { }
  ngOnInit() {
  }

  objectValues = Object.values;
  objectKeys = Object.keys;

  orderByTime(prop: string) {
    var spec = Object.values(prop).sort(function (one, two) {
      return one['createTime'] - two['createTime'];
    });
    return spec;
  }

  userId;
  className;
  itemName;



  speClass;
  specType;
  required;
  optional;

  speClassList;
  specifyList;

  bag = {};



  ionViewWillEnter() {
    this.afAuth.authState.subscribe((data) => {
      if (!data) { this.router.navigateByUrl('/login'); console.log('goToLogin'); }
      var addressNumber = data['email'].indexOf('@');
      this.userId = data['email'].substring(0, addressNumber);
      this.speClass = this.route.snapshot.paramMap.get('oldSpeClass'); console.log(this.speClass);
      var detail;
      this.afDB.database.ref(this.userId + '/DBAddress').once('value', function (snapshot) {
        detail = snapshot.val(); console.log(detail);
      }).then(e => {
        this.userId = detail['userId'];
        this.itemName = detail['itemName'];
        this.className = detail['className'];
        this.getDetail();
      });
    });
    console.log('ionViewWillEnter');
  }
  getDetail() {
    var that = this;
    this.afDB.database.ref(this.userId + '/specifyList').on('value', function (snapshot) {
      that.specifyList = snapshot.val(); console.log(that.specifyList);
    });
    var speClassList;
    this.afDB.database.ref(this.userId + '/menuList/' + this.className + '/' + this.itemName + '/speClass').once('value', function (snapshot) {
      speClassList = snapshot.val();
    }).then(e => {
      this.speClassList = speClassList; console.log(speClassList);
      if (this.speClass == '規格') { this.required = true; this.specType = '必選'; }
      if (this.speClass == '規格' || speClassList[this.speClass]['specType'] == '必選') {
        this.required = true; this.optional = false;
      } else {
        this.optional = true; this.required = false;
      }
    });
  }

  editSpeClass() {
    var oldSpeClass = this.speClass; console.log(this.speClass);
    var itemDBAddress = this.validaSpeClass(); console.log(itemDBAddress, this.bag);
    this.afDB.list(itemDBAddress).set(this.speClass, this.bag).then(e => {
      oldSpeClass = false; itemDBAddress = '';
      this.goBack();
    });
  }

  validaSpeClass() {
    if (this.bag) {
      if (this.required) { this.specType = '必選'; } else { this.specType = '選填'; }
      var itemDBAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName + '/specify';
    } else {
      var itemDBAddress = '';
      this.presentToast('選擇規格 新增至分類下');
    }
    return itemDBAddress;
  }


  deleteSpeClass() {
    var itemDBAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName;
    this.afDB.list(itemDBAddress + '/speClass/' + this.speClass).remove();
    this.afDB.list(itemDBAddress + '/specify/' + this.speClass).remove().then(v => {
      itemDBAddress = '';
      this.goBack();
      this.presentToast('已刪除');
    });
  }

  //======================================================================================
  async addSpec(itemSpeClass) {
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
            var itemDBAddress = this.userId + '/specifyList';
            if (!data.price) { if (itemSpeClass == '規格') { data.price = 1 } else { data.price = 0; } }
            var createTime = moment().format('YYYYMMDDHHmmss');

            var newSpec = {
              specName: data.specName,
              price: parseInt(data.price),
              createTime: parseInt(createTime)
            };
            this.afDB.list(itemDBAddress).update(data.specName, newSpec);
            this.specifyList[data.specName] = newSpec;
            //console.log('newProd', this.newProd); console.log('newSpecify', this.newSpecify);
          }
        }
      ]
    });
    await alert.present();
  }

  async editSpec(oldSpec) {
    console.log(oldSpec);
    var specName = oldSpec['specName'];
    const alert = await this.alertController.create({
      header: specName,
      inputs: [
        { name: 'price', type: 'tel', placeholder: '價格', value: this.specifyList[specName]['price'] },
      ],
      buttons: [
        {
          text: '確定', cssClass: 'secondary', handler: data => {
            var itemDBAddress = this.userId + '/specifyList';
            this.specifyList[specName]['price'] = parseInt(data.price);
            this.afDB.list(itemDBAddress + '/' + specName).set('price', parseInt(data.price));
          }
        }, {
          text: '刪除', handler: data => {
            console.log(oldSpec);
            this.deleteSpec(oldSpec);
          }
        }, {
          text: '售完/開賣', handler: data => {
            var DBAddress = this.userId + '/specifyList/' + data.specName;
            if (this.specifyList[data.specName]['stopSelling']) {
              this.afDB.list(DBAddress + '/stopSelling').remove();
            } else {
              this.afDB.list(DBAddress).set('stopSelling', true);
            }
          }
        }, { text: '取消', role: 'cancel', handler: () => { console.log('Cancel', oldSpec); } }
      ]
    });
    await alert.present();
  }

  deleteSpec(oldSpec) {
    this.afDB.list(this.userId + '/specifyList/' + oldSpec['specName']).remove();
    delete this.specifyList[oldSpec['specName']];
    if (this.bag[oldSpec['specName']]) { delete this.bag[oldSpec['specName']]; }
    var menuList;
    this.afDB.database.ref(this.userId + '/menuList').once('value', function (snapshot) {
      menuList = snapshot.val(); console.log('menuList', menuList);
    }).then(e => {
      Object.values(menuList).forEach(classList => {
        Object.values(classList).forEach(prod => {
          if (prod['specify']) {
            Object.values(prod['specify']).forEach(spec => {
              console.log('oldSpec', oldSpec, 'spec', spec);
              var menu_spec = spec[oldSpec['specName']];
              if (menu_spec) {
                var DBAddress = this.userId + '/menuList/' + prod['className'] + '/' + prod['name'] + '/specify/' + menu_spec['speClass'] + '/' + menu_spec['specName'];
                this.afDB.list(DBAddress).remove().then(e => {
                });
              }
            });
          }
        });
      });
    });
  }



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
    //this.navCtrl.goBack();
    this.router.navigateByUrl('/addNewSpec/' + this.className + '/' + this.itemName);
  }
}
