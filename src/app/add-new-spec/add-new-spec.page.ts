import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { NavController } from '@ionic/angular';

import { AngularFireAuth } from 'angularfire2/auth';
import { AngularFireDatabase } from '@angular/fire/database';

import { ToastController } from '@ionic/angular';
import { AlertController } from '@ionic/angular';

import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

import { ActionSheetController } from '@ionic/angular';

import * as moment from 'moment';



@Component({
  selector: 'app-add-new-spec',
  templateUrl: './add-new-spec.page.html',
  styleUrls: ['./add-new-spec.page.scss'],
})
export class AddNewSpecPage implements OnInit {

  objectValues = Object.values;
  objectKeys = Object.keys;

  orderByTime(prop: string) {
    var spec = Object.values(prop).sort(function (one, two) {
      return one['createTime'] - two['createTime'];
    });
    return spec;
  }


  stringSpec = '規格';


  className: string;
  itemName: string;
  descript: string = '';

  //specify = [];
  //speClass = [];


  specName = [];
  price: number;
  itemSpec;
  amount = 1;



  existedProd = {};
  newProd = {};
  newSpeClass;
  newSpecify;



  bag = [];
  page = 'addToCart';
  editField = '';

  itemSpeClassList: Observable<any[]>;
  itemSpecNameList: Observable<any[]>;



  itemList = [];
  userId;
  storeId;

  constructor(public navCtrl: NavController,
    public toastController: ToastController, public alertController: AlertController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private route: ActivatedRoute, private router: Router,
    public actionSheetController: ActionSheetController
  ) { }

  ngOnInit() {
    this.afAuth.authState.subscribe((data) => {
      if (!data) {
        this.router.navigateByUrl('/login');
        console.log('goToLogin');
      }
      var addressNumber = data['email'].indexOf('@');
      this.userId = data['email'].substring(0, addressNumber);
      this.storeId = this.userId;
      this.className = this.route.snapshot.paramMap.get('className');
      this.itemName = this.route.snapshot.paramMap.get('itemName');
      var page = this.route.snapshot.paramMap.get('page');
      // addProd:  /className  addToCart:  /className/itemName    edit: /className/itemName/4
      if (this.itemName) {
        if (page) { this.page = 'edit'; } else { this.page = 'addToCart'; }
      } else {
        this.page = 'addProd';
        this.itemName = '';
        this.descript = '';
        this.getItemList();
      }
      this.getItemDBAddress();
      console.log('ngOnInit');
    });

  }

  getItemList() {
    var menuList = this.afDB.database.ref(this.userId + '/menuList/' + this.className);
    var itemList = [];
    menuList.once('value', function (snapshot) {
      var item = snapshot.val();
      Object.values(item).forEach(item => { itemList.push(item['name']); });
    }).then(v => { this.itemList = itemList; });
  }

  getItemDBAddress() {
    console.log('getItemDBAddress');
    var menuList = this.afDB.list(this.userId + '/menuList/' + this.className).valueChanges();
    menuList.forEach(item => {
      item.forEach(item => {
        this.existedProd[item['name']] = item;
        if (item['name'] == this.itemName) {
          if (item['descript']) { this.descript = item['descript']; }
        }
      });
      if (this.existedProd[this.itemName]['specify']) {
        this.newSpecify = this.existedProd[this.itemName]['specify'];
      } else { this.newSpecify = false; }
      if (this.existedProd[this.itemName]['speClass']) {
        this.newSpeClass = this.existedProd[this.itemName]['speClass'];
      } else { this.newSpeClass = false; }
      //console.log(this.existedProd, 'newSpecify', this.newSpecify, 'newSpeClass', this.newSpeClass);
    });
    var itemDBAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName;
    this.itemSpeClassList = this.afDB.list(itemDBAddress + '/speClass', ref => ref.orderByChild('createTime')).valueChanges();
    this.itemSpecNameList = this.afDB.list(itemDBAddress + '/specify', ref => ref.orderByChild('createTime')).valueChanges();

  }

  //=================================================================

  addToBag(itemSpec) {
    var bagClass = Object.keys(this.bag);
    if (this.bag[itemSpec.speClass] == itemSpec) {
      delete this.bag[itemSpec.speClass];
      delete bagClass[itemSpec.speClass];
    } else {
      this.bag[itemSpec.speClass] = itemSpec;
      bagClass[itemSpec.speClass] = itemSpec.speClass;
    }
  }

  bagConfirm() {
    var bagClass = Object.keys(this.bag);
    var required = Object.values(bagClass).some(function (speClass, index, bagClass) {
      return speClass == '規格'
    });
    if (required) {
      var cartSpec = "", cartPrice: number = 0;
      Object.values(bagClass).forEach(bagItem => {
        if (cartSpec == "") {
          cartSpec += this.bag[bagItem].specName;
        } else {
          cartSpec += '_' + this.bag[bagItem].specName;
        }
        cartPrice += parseInt(this.bag[bagItem].price);
      });
      this.checkItemName(this.itemName);
      //this.router.navigateByUrl('/tabs/(menu:menu)');
    } else {
      alert('請選擇規格');
    }
  }
  //=================================================================
  checkItemName(itemName) {
    if (itemName == '') {
      alert('請輸入商品名稱');
    } else {
      var required = this.itemList.some(function (name, index, bagClass) {
        return name == itemName;
      });
      console.log('ckeckItemName', required);
      if (required) {
        alert('已存在此名稱');
        this.itemName = '';
      }
    }
  }

  clickAddSpec(itemSpeClass) {
    console.log('has itemName?', Boolean(this.itemName));
    if (this.itemName) {
      this.addSpec(itemSpeClass);
    } else {
      this.checkItemName(this.itemName);
      console.log('clickAddSpec');
    }
  }

  async addSpec(itemSpeClass) {
    const alert = await this.alertController.create({
      header: '新增細項',
      inputs: [
        { name: 'specName', type: 'text', placeholder: '大杯' },
        { name: 'price', type: 'tel', placeholder: '價格' },
      ],
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary',
          handler: () => { /*console.log('Confirm Cancel'); */ }
        }, {
          text: '確定',
          handler: data => {
            var v = this.validaSpecName(data, false);
            if (!data.price) { if (itemSpeClass == '規格') { data.price = 1 } else { data.price = 0; } }
            var newSpec = {
              'specName': data.specName,
              'speClass': itemSpeClass,
              'createTime': parseInt(v['currenTime']),
              'price': parseInt(data.price)
            };
            var prod = {
              'name': this.itemName,
              'descript': this.descript,
              'createTime': parseInt(v['currenTime'])
            }; console.log(prod, newSpec);
            this.afDB.list(v['itemDBAddress']).update(this.itemName, prod);
            this.afDB.list(v['itemDBAddress'] + '/' + this.itemName + '/specify/' + itemSpeClass).update(data.specName, newSpec);
            this.getItemDBAddress();
          }
        }
      ]
    });
    await alert.present();
  }

  async editSpec(oldSpec) {
    const alert = await this.alertController.create({
      header: '編輯細項',
      inputs: [
        { name: 'specName', type: 'text', placeholder: '大杯、中杯、小杯', value: oldSpec['specName'] },
        { name: 'price', type: 'tel', placeholder: '價格', value: oldSpec['price'] },
      ],
      buttons: [
        {
          text: '確定', handler: data => {
            var v = this.validaSpecName(data, oldSpec);
            if (data.price) { } else {
              if (oldSpec['speClass'] == '規格') { data.price = 1; } else { data.price = 0; }
            }
            var newSpec = {
              'specName': data.specName,
              'speClass': oldSpec['speClass'],
              'createTime': parseInt(v['currenTime']),
              'price': parseInt(data.price)
            }; console.log(newSpec);
            this.afDB.list(v['itemDBAddress']).update(data.specName, newSpec);
          }
        }, {
          text: '刪除', handler: data => {
            var oldSpecAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName + '/specify/' + oldSpec['speClass'] + '/' + oldSpec['specName'];
            this.afDB.list(oldSpecAddress).remove()
              .then(e => { oldSpecAddress = ''; console.log(e, 'remove', oldSpecAddress); });
          }
        }, {
          text: '取消', role: 'cancel', cssClass: 'secondary',
          handler: () => { console.log('Cancel', oldSpec); }
        }
      ]
    });
    await alert.present();
  }

  validaSpecName(data, oldSpec) {
    var specList = [];
    if (this.newSpecify) {
      Object.values(this.newSpecify).forEach(element => {
        Object.values(element).forEach(element => {
          specList.push(element['specName']);
        });
      });
      var validaSpecName = specList.some(item => { return item == data.specName; });
      if (validaSpecName) {
        this.presentToast('重複的規格名稱');
        var itemDBAddress = '';
      } else {
        if (data.specName) {
          var currenTime = moment().format('YYYYMMDDHHmmss');
          if (oldSpec) {
            var itemDBAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName + '/specify/' + oldSpec['speClass'];
            if (data.specName == oldSpec['specName']) { } else {
              var oldSpecAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName + '/specify/' + oldSpec['speClass'] + '/' + oldSpec['specName'];
              this.afDB.list(oldSpecAddress).remove()
                .then(e => { oldSpecAddress = ''; console.log(e, 'remove', oldSpecAddress); });
            }
          } else { var itemDBAddress = this.userId + '/menuList/' + this.className; }
        } else {
          this.presentToast('請輸入規格名稱');
          var itemDBAddress = '';
        }
      }
      var v = {};
      v['currenTime'] = currenTime;
      v['itemDBAddress'] = itemDBAddress;
    } else { console.log('newSpec=false'); }
    return v;
  }

  async presentToast(message) {
    const toast = await this.toastController.create({
      position: 'middle',
      message: message,
      duration: 1500
    });
    toast.present();
  }

  checkSpec() {
    console.log(Boolean(this.newSpecify), 'checkSpec');
    if (this.newSpecify && this.newSpecify.hasOwnProperty('規格')) {
      this.addSpeClass();
    } else {
      alert('至少一組規格');
      //this.addSpec('規格');
    }
  }

  async addSpeClass() {
    var currenTime = moment().format('YYYYMMDDHHmmss');
    const alert = await this.alertController.create({
      header: '新增其他規格',
      inputs: [
        { name: 'speClass', type: 'text', placeholder: '甜度/溫度/辣度/加料' },
      ],
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary',
          handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '確定',
          handler: data => {
            var v = this.validaSpeClass(data, false);
            this.afDB.list(v['itemDBAddress']).update(data.speClass, v['newSpeClass']);
            this.getItemDBAddress();
          }
        }
      ]
    });
    await alert.present();
  }

  async editSpeClass(oldSpeClass) {
    console.log('pressSpec', oldSpeClass);
    const alert = await this.alertController.create({
      header: '編輯類別名稱',
      inputs: [
        { name: 'speClass', type: 'text', value: oldSpeClass },
      ],
      buttons: [
        {
          text: '確定', handler: data => {
            var v = this.validaSpeClass(data, oldSpeClass);
            this.afDB.list(v['itemDBAddress'] + '/speClass/' + oldSpeClass).remove()
              .then(v => {
                this.afDB.list(v['itemDBAddress'] + '/speClass').set(data.speClass, v['newSpeClass']);
              });
            Object.values(this.newSpecify[oldSpeClass]).forEach(element => {
              this.newSpecify[oldSpeClass][element['specName']]['speClass'] = data.speClass;
            });
            this.afDB.list(v['itemDBAddress'] + '/specify').set(data.speClass, this.newSpecify[oldSpeClass])
              .then(v => {
                this.afDB.list(v['itemDBAddress'] + '/specify/' + oldSpeClass).remove().then(v => { oldSpeClass = ''; });
              });
            this.getItemDBAddress();
          }
        }, {
          text: '刪除', cssClass: 'secondary',
          handler: () => {
            var itemDBAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName;
            this.afDB.list(itemDBAddress + '/speClass/' + oldSpeClass).remove();
            this.afDB.list(itemDBAddress + '/specify/' + oldSpeClass).remove().then(v => {
              itemDBAddress = '';
              oldSpeClass = '';
            });
          }
        }, {
          text: '取消', role: 'cancel', cssClass: 'secondary',
          handler: () => { console.log('取消'); }
        }
      ]
    });
    await alert.present();
  }

  validaSpeClass(data, oldSpeClass) {
    var item = this.afDB.database.ref(this.userId + '/menuList/' + this.className + '/' + this.itemName + '/speClass');
    var classList = [];
    item.once('value', function (snapshot) {
      var item = snapshot.val(); //console.log(item);
      Object.values(item).forEach(item => { classList.push(item['className']); });
    });
    var validaSpeClass = classList.some(item => { return item == data.speClass; });
    //console.log(validaSpeClass, classList);
    var newSpeClass = {};
    if (validaSpeClass) {
      this.presentToast('重複的分類名稱');
      var itemDBAddress = '';
    } else {
      if (data.speClass) {
        var currenTime = moment().format('YYYYMMDDHHmmss');
        if (oldSpeClass) {
          var itemDBAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName;
        } else {
          var itemDBAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName + '/speClass';
        }
        newSpeClass = {
          'className': data.speClass,
          'createTime': parseInt(currenTime)
        };
      } else { var itemDBAddress = ''; }
    }
    var v = {};
    v['currenTime'] = currenTime;
    v['itemDBAddress'] = itemDBAddress;
    v['newSpeClass'] = newSpeClass;
    return v;
  }

  async syncSpec() {
    const alert = await this.alertController.create({
      //header: '同步「' + this.itemName + ' 」規格至「' + this.className + '」下所有商品？',
      header: '「' + this.className + '」下所有商品，將取代為此頁規格',
      buttons: [
        {
          text: '取消',
          role: 'cancel',
          cssClass: 'secondary',
          handler: () => {
            console.log('Confirm Cancel');
          }
        }, {
          text: '確定',
          handler: data => {
            var spec = this.newSpecify;
            var itemDBAddress = this.userId + '/menuList/' + this.className;
            var menuList = this.afDB.database.ref(itemDBAddress);
            var firebase = this.afDB;
            menuList.once('value', function (snapshot) {
              var item = snapshot.val();
              Object.values(item).forEach(item => {
                firebase.list(itemDBAddress + '/' + item['name']).set('specify', spec);
                console.log(item['name']);
              });
            }).then(v => {

            });
          }
        }
      ]
    });
    await alert.present();
  }
  //=================================================================
  saveProduct() {
    if (this.newSpecify && this.newSpecify['規格']) {
      this.router.navigateByUrl('/tabs/(menu:menu)');
    } else {
      alert('至少輸入一組規格');
    }
  }

  ionViewWillLeave() {
    this.checkMinPrice();
  }

  checkMinPrice() {
    this.getItemDBAddress();
    var prod = this.existedProd[this.itemName];
    console.log(prod);
    var minPrice, specify;
    specify = Object.values(prod['specify']['規格']).filter(specItem => { return specItem['speClass'] == '規格'; });
    specify.forEach(spec => {
      console.log(spec); /*    [{…}, {…}]
      0: {specName: "ee", speClass: "規格", createTime: 20191126151248, price: 88}
      1: {specName: "oo", speClass: "規格", createTime: 20191126151256, price: 38} */
      var now = spec['price'];
      if (prod['price']) {
        minPrice = prod['price'];
      } else {
        minPrice = now;
      }
      console.log(Boolean(prod['price']), now, minPrice);
      if (now < minPrice) {
        minPrice = now;
      }
    });
    if (prod['price'] != minPrice) {
      var itemDBAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName;
      this.afDB.list(itemDBAddress).set('minPrice', parseInt(minPrice));
    } else {
      console.log(prod['price'], minPrice);
    }
  }

  editDesc() {
    this.page = 'edit';
    this.editField = 'desc';
  }
}
