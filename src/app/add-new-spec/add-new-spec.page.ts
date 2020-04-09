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


  itemList = [];
  existedProd = {};
  newProd = {};
  newSpeClass;
  newSpecify;


  bag = [];
  page = 'addProd';
  editField = '';

  itemSpeClassList: Observable<any[]>;
  itemSpecNameList: Observable<any[]>;

  userId;
  storeId;

  constructor(public navCtrl: NavController,
    public toastController: ToastController, public alertController: AlertController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private route: ActivatedRoute, private router: Router,
    public actionSheetController: ActionSheetController
  ) { }

  ionViewWillEnter() { console.log('ionViewWillEnter'); }
  ionViewDidEnter() { console.log('ionViewDidEnter'); }

  ngOnInit() {
    this.afAuth.authState.subscribe((data) => {
      if (!data) { this.router.navigateByUrl('/login'); console.log('goToLogin'); }
      var addressNumber = data['email'].indexOf('@');
      this.userId = data['email'].substring(0, addressNumber);
      this.storeId = this.userId;
      this.className = this.route.snapshot.paramMap.get('className');
      this.itemName = this.route.snapshot.paramMap.get('itemName');
      // addProd:  /className  edit:  /className/itemName
      if (this.itemName) {
        this.page = 'edit';
        this.getItemDetail();
      } else {
        this.page = 'addProd';
        this.itemName = '';
        this.descript = '';
      }
      this.getItemList();
      console.log('ngOnInit');
    });
  }

  getItemList() {
    var that = this;
    var menuList = this.afDB.database.ref(this.userId + '/menuList/' + this.className);
    var itemList = [];
    menuList.once('value', function (snapshot) {
      var item = snapshot.val(); //console.log(item);
      if (item) {
        Object.values(item).forEach(item => {
          itemList.push(item['name']);
          that.existedProd[item['name']] = item;
        });
      } else {/*新類別 沒舊產品的時候*/ }
    }).then(e => { this.itemList = itemList; console.log('itemList', this.itemList); });
  }

  getItemDetail() {
    console.log('getItemDetail');
    var item;
    var itemDBAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName;
    var prod = this.afDB.database.ref(itemDBAddress);
    prod.once('value', function (snapshot) {
      item = snapshot.val(); //console.log(item);
    }).then(e => {
      if (item) {
        //this.newProd = item; console.log(this.newProd);if (item['minPrice']) { this.price = item['minPrice']; }
        if (item['specify']) { this.newSpecify = item['specify']; } else { this.newSpecify = false; }
        if (item['speClass']) { this.newSpeClass = item['speClass']; } else { this.newSpeClass = false; }
        this.descript = item['descript'];
      } else {
        this.newSpecify = false;
        this.newSpeClass = false;
      }
      /*
      console.log('newProd', this.newProd, Boolean(this.newProd));
      console.log('newSpecify', this.newSpecify, Boolean(this.newSpecify));
      console.log('newSpeClass', this.newSpeClass, Boolean(this.newSpeClass));*/
    });
    this.itemSpeClassList = this.afDB.list(itemDBAddress + '/speClass', ref => ref.orderByChild('createTime')).valueChanges();
    this.itemSpecNameList = this.afDB.list(itemDBAddress + '/specify', ref => ref.orderByChild('createTime')).valueChanges();
  }

  //=================================================================
  async addSpec(itemSpeClass) {
    this.getItemDetail();
    console.log('page', this.page);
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
            var itemDBAddress = this.validaSpecName(data, false); //console.log(v);
            if (!data.price) { if (itemSpeClass == '規格') { data.price = 1 } else { data.price = 0; } }
            var createTime = moment().format('YYYYMMDDHHmmss');
            if (this.page == 'addProd') {
              var prod = { 'name': this.itemName, 'descript': this.descript, 'createTime': parseInt(createTime) };
              this.afDB.list(itemDBAddress).update(this.itemName, prod);
            } else { }
            var newSpec = {
              'speClass': itemSpeClass,
              'specName': data.specName,
              'price': parseInt(data.price),
              'createTime': parseInt(createTime)
            };
            this.afDB.list(itemDBAddress + '/' + this.itemName + '/specify/' + itemSpeClass).update(data.specName, newSpec);
            //console.log('newProd', this.newProd); console.log('newSpecify', this.newSpecify);
          }
        }
      ]
    });
    await alert.present();
  }

  async editSpec(oldSpec) {
    this.getItemDetail(); console.log(this.page);
    const alert = await this.alertController.create({
      header: '編輯細項',
      inputs: [
        { name: 'specName', type: 'text', placeholder: '大杯、中杯、小杯', value: oldSpec['specName'] },
        { name: 'price', type: 'tel', placeholder: '價格', value: oldSpec['price'] },
      ],
      buttons: [
        {
          text: '確定', handler: data => {
            var itemDBAddress = this.validaSpecName(data, oldSpec);
            if (!data.price) { if (oldSpec['speClass'] == '規格') { data.price = 1; } else { data.price = 0; } }
            var newSpec = {
              'speClass': oldSpec['speClass'],
              'specName': data.specName,
              'price': parseInt(data.price),
              'createTime': oldSpec['createTime']
            };
            this.afDB.list(itemDBAddress).update(data.specName, newSpec);
          }
        }, {
          text: '刪除', handler: data => {
            var oldSpecAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName + '/specify/' + oldSpec['speClass'] + '/' + oldSpec['specName'];
            this.afDB.list(oldSpecAddress).remove().then(e => { oldSpecAddress = ''; console.log(e, 'remove', oldSpecAddress); });
          }
        }, { text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Cancel', oldSpec); } }
      ]
    });
    await alert.present();
  }

  validaSpecName(data, oldSpec) {
    if (data.specName) {
      var specList = [];
      if (this.newSpecify) { } else { this.newSpecify = {} }
      Object.values(this.newSpecify).forEach(element => { Object.values(element).forEach(element => { specList.push(element['specName']); }); });
      var validaSpecName = specList.some(item => { return item == data.specName; });
      if (data.specName == oldSpec['specName']) {
        var itemDBAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName + '/specify/' + oldSpec['speClass'];
      } else {
        if (validaSpecName) {
          this.presentToast('重複的規格名稱', 'middle');
          var itemDBAddress = '';
        } else {
          if (oldSpec) {
            var itemDBAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName + '/specify/' + oldSpec['speClass'];
            this.afDB.list(itemDBAddress + '/' + oldSpec['specName']).remove()
              .then(e => { oldSpec = false; console.log(e, 'remove', oldSpec); });
          } else { var itemDBAddress = this.userId + '/menuList/' + this.className; }
        }
      }
    } else {
      this.presentToast('請輸入規格名稱', 'middle');
      var itemDBAddress = '';
    }
    return itemDBAddress;
  }

  async addSpeClass() {
    this.getItemDetail();
    const alert = await this.alertController.create({
      header: '新增其他規格',
      inputs: [{ name: 'speClass', type: 'text', placeholder: '甜度/溫度/辣度/加料' },],
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '確定', handler: data => {
            var itemDBAddress = this.validaSpeClass(data, false);
            console.log(itemDBAddress);
            var createTime = moment().format('YYYYMMDDHHmmss');
            this.afDB.list(itemDBAddress).update(data.speClass, {
              className: data.speClass,
              createTime: parseInt(createTime)
            });
          }
        }
      ]
    });
    await alert.present();
  }

  validaSpeClass(data, oldSpeClass) {
    if (data.speClass) {
      var classList = [];
      console.log(this.newSpeClass);
      if (this.newSpeClass) { } else { this.newSpeClass = {}; }
      Object.values(this.newSpeClass).forEach(item => { classList.push(item['className']); });
      var validaSpeClass = classList.some(item => { return item == data.speClass; });
      console.log(validaSpeClass, classList);
      if (data.speClass == oldSpeClass['className']) {
        var itemDBAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName;
      } else {
        if (validaSpeClass) {
          var itemDBAddress = ''; console.log(Boolean(itemDBAddress));
          this.presentToast('重複的分類名稱', 'middle');
        } else {
          if (oldSpeClass) {//editSpec
            var itemDBAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName;
          } else {//addSpec
            var itemDBAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName + '/speClass';
          }
        }
      }
    } else {
      this.presentToast('請輸入分類名稱', 'middle');
      var itemDBAddress = '';
    }
    return itemDBAddress;
  }

  async editSpeClass(oldSpeClass) {
    this.getItemDetail();
    console.log(oldSpeClass); var oldClassName = oldSpeClass['className'];
    const alert = await this.alertController.create({
      header: '編輯類別名稱',
      inputs: [{ name: 'speClass', type: 'text', value: oldClassName },],
      buttons: [
        {
          text: '確定', handler: data => {
            var itemDBAddress = this.validaSpeClass(data, oldSpeClass);
            console.log(itemDBAddress);
            if (itemDBAddress == '') {//位址出錯，就能保留對話框
              console.log('itemDBAddress為空');
              oldSpec = false;
              this.afDB.list(itemDBAddress).update(data.speClass, oldSpec);
            } else {
              this.afDB.list(itemDBAddress + '/speClass/' + oldClassName).remove();
              this.afDB.list(itemDBAddress + '/speClass').update(
                data.speClass, {
                  className: data.speClass,
                  createTime: oldSpeClass['createTime']
                });
              if (this.newSpecify[oldClassName]) {
                var oldSpec = {};
                Object.values(this.newSpecify[oldClassName]).forEach(item => {
                  item['speClass'] = data.speClass;
                  oldSpec[item['specName']] = item;
                });
                this.afDB.list(itemDBAddress + '/specify').update(data.speClass, oldSpec).then(e => {
                  this.afDB.list(itemDBAddress + '/specify/' + oldClassName).remove()
                    .then(e => { oldSpeClass = false; itemDBAddress = ''; });
                });
              } else { console.log('this.newSpecify[oldClassName]', this.newSpecify[oldClassName], oldClassName); }
            }
          }
        }, {
          text: '刪除', cssClass: 'secondary', handler: () => {
            var itemDBAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName;
            this.afDB.list(itemDBAddress + '/speClass/' + oldClassName).remove();
            this.afDB.list(itemDBAddress + '/specify/' + oldClassName).remove().then(v => {
              itemDBAddress = '';
              oldSpeClass = false;
            });
          }
        }, { text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('取消'); } }
      ]
    });
    await alert.present();
  }

  async syncSpec() {
    const alert = await this.alertController.create({
      //header: '同步「' + this.itemName + ' 」規格至「' + this.className + '」下所有商品？',
      header: '「' + this.className + '」下所有商品，將取代為此頁規格',
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '確定', handler: data => {
            this.getItemList();
            var spec; var specify; var speClass;
            var itemDBAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName;
            var prod = this.afDB.database.ref(itemDBAddress);
            prod.once('value', function (snapshot) {
              var item = snapshot.val();
              if (item) {
                speClass = item['speClass'];
                specify = item['specify'];
                spec = item['specify']['規格'];
              } else { } //console.log(item);
              //console.log('speClass', speClass, 'specify', specify, 'spec', spec);
            }).then(e => {
              var minPrice;
              Object.values(spec).forEach(spec => {
                var now = spec['price'];
                if (!minPrice) { minPrice = now; }
                if (now < minPrice) { minPrice = now; } console.log(now, minPrice);
              }); console.log('minPrice', minPrice);
              this.itemList.forEach(name => {
                var itemDBAddress = this.userId + '/menuList/' + this.className + '/' + name;
                if (name == this.itemName) {
                } else {
                  if (speClass) {
                    this.afDB.list(itemDBAddress).set('speClass', speClass);
                  } else {
                    this.afDB.list(itemDBAddress + '/speClass').remove();
                  }
                  this.afDB.list(itemDBAddress).set('specify', specify);
                }
                this.afDB.list(this.userId + '/menuList/' + this.className + '/' + name).set('minPrice', parseInt(minPrice));
              });
            });
            this.presentToast('已同步完成，請至菜單頁查看', 'middle');
          }
        }
      ]
    });
    await alert.present();
  }
  //===============================check==================================

  clickAddSpecButton(itemSpeClass) {
    console.log('has itemName?', Boolean(this.itemName));
    if (this.itemName) {
      this.addSpec(itemSpeClass);
    } else {
      this.checkItemName(this.itemName);
      console.log('clickAddSpecButton');
    }
  }

  checkItemName(itemName) {
    if (itemName == '') {
      this.presentToast('請輸入商品名稱', 'middle');
    } else {
      var required = this.itemList.some(function (name, index, bagClass) { return name == itemName; });
      console.log('checkItemName', required);
      if (required) {
        this.presentToast('已存在此名稱', 'middle');
        this.itemName = '';
      } else { //正常流程的「新增商品」
        this.getItemDetail();
      }
    }
  }

  checkSpec(type) {
    var spec;
    var itemDBAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName;
    var prod = this.afDB.database.ref(itemDBAddress);
    prod.once('value', function (snapshot) {
      var item = snapshot.val(); console.log(item);
      if (item) { spec = item['specify']; } else { spec = false; }//console.log('spec', spec);
    }).then(e => {
      if (type == 'saveProduct') {
        if (spec && spec['規格']) {
          this.router.navigateByUrl('/tabs/(menu:menu)');
        } else {
          this.presentToast('至少輸入一組規格', 'middle');
        } 
        console.log(Boolean(spec && spec['規格']), 'spec', spec, 'spec["規格"]', spec['規格']);
      } else if (type == 'addOtherSpec') {
        if (spec && spec['規格']) {
          this.addSpeClass();
        } else {
          this.presentToast('請先輸入一組規格', 'middle');
        } 
        console.log(Boolean(spec && spec['規格']), 'spec', spec, 'spec["規格"]', spec['規格']);
      } else if (type == 'backButton') {
        this.router.navigateByUrl('/tabs/(menu:menu)');
      } else {
        console.log(type);
        this.router.navigateByUrl('/tabs/(menu:menu)');
      }
    });
  }

  checkMinPrice(itemName) {
    var spec; var item;
    var prod = this.afDB.database.ref(this.userId + '/menuList/' + this.className + '/' + itemName);
    prod.once('value', function (snapshot) {
      item = snapshot.val();// console.log(item);
      if (item) { spec = item['specify']['規格']; } else { spec = false; }
    }).then(e => {
      var minPrice;
      Object.values(spec).forEach(spec => { //console.log('checkMinPrice', spec); 
        var now = spec['price'];
        if (!minPrice) { minPrice = now; }
        if (now < minPrice) { minPrice = now; }
        console.log(now, minPrice);
      });
      if (item['minPrice'] != minPrice) { //console.log(item['minPrice'], minPrice);
        this.afDB.list(this.userId + '/menuList/' + this.className + '/' + itemName).set('minPrice', parseInt(minPrice));
      } else { }
    });
  }

  async presentToast(message, position) {
    const toast = await this.toastController.create({
      position: position,
      message: message,
      duration: 1500
    });
    toast.present();
  }

  editDesc() {
    this.page = 'edit';
    this.editField = 'desc';
  }
  addAmount() {
    var amount = this.amount;
    amount += 1;
    this.amount = amount;
  }
  rmAmount() {
    var amount = this.amount;
    if (amount == 1) {
      this.presentToast('只剩一個了', 'middle');
    } else {
      amount -= 1;
    }
    this.amount = amount;
  }
  ionViewWillLeave() {
    console.log('ionViewWillLeave');
    this.checkMinPrice(this.itemName);
  }
  ionViewDidLeave() { console.log('ionViewDidLeave'); }
  ngOnDestroy() { console.log('ngOnDestroy'); }

}
