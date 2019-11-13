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

  currenTime = moment().format('YYYYMMDDHHmmss');

  className: string;
  itemName: string;
  descript: string;
  amount = 1;

  specify = [];
  itemNameList = [];
  bag = [];
  userId;
  storeId;

  itemDBAddress;
  cart: Observable<any[]>;
  menuList: Observable<any[]>;
  itemSpeClassList: Observable<any[]>;
  itemSpecNameList: Observable<any[]>;

  //edit   4    addProd  7    addToCart   9
  page = 'addToCart';
  editField = '';


  constructor(public navCtrl: NavController,
    public toastController: ToastController, public alertController: AlertController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private route: ActivatedRoute, private router: Router,
    public actionSheetController: ActionSheetController
  ) { }

  ionViewDidLeave() {
    this.specify = [];
  }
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
      this.menuList = this.afDB.list(this.userId + '/menuList/' + this.className).valueChanges();
      if (this.itemName) {
        if (page) {
          this.page = 'edit';
        } else {
          this.page = 'addToCart';
        }
        this.menuList.forEach(id => {
          id.forEach(item => {
            if (item['name'] == this.itemName) {
              this.descript = item['descript'];
            }
          });
        });
        this.getItemDBAddress();
      } else {
        this.itemName = '';
        this.descript = '';
        this.page = 'addProd';
        this.getItemList();
      }
    });
  }

  getItemDBAddress() {
    this.itemDBAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName;
    this.itemSpeClassList = this.afDB.list(this.itemDBAddress + '/speClass').valueChanges();
    this.itemSpecNameList = this.afDB.list(this.itemDBAddress + '/specify', ref => ref.orderByChild('createTime')).valueChanges();
  }

  async SyncSpec() {
    var currenTime = moment().format('YYYYMMDDHHmmss');
    const alert = await this.alertController.create({
      header: '確定同步 ' + this.itemName + ' 規格至' + this.className + '下所有商品嗎？',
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
            var specify = {}, speClass = {};
            var specifyList = this.afDB.list(this.userId + '/menuList/' + this.className + '/' + this.itemName + '/specify').valueChanges();
            specifyList.forEach(item => {
              for (var i = 0; i < item.length; i++) {
                specify[item[i]['specName']] = item[i];
              }
              console.log(specify);
            });
            var speClassList = this.afDB.list(this.userId + '/menuList/' + this.className + '/' + this.itemName + '/speClass').valueChanges();
            speClassList.forEach(item => {
              for (var i = 0; i < item.length; i++) {
                speClass[item[i]['key']] = item[i];
              }
              console.log(speClass);
            });
            var itemList = this.afDB.list(this.userId + '/menuList/' + this.className).valueChanges();
            itemList.forEach(itemList => {
              itemList.forEach(item => {
                this.afDB.list(this.userId + '/menuList/' + this.className + '/' + item['name']).set('specify', specify);
                this.afDB.list(this.userId + '/menuList/' + this.className + '/' + item['name']).set('speClass', speClass);
              });
            });
          }
        }
      ]
    });
    await alert.present();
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
    console.log(this.bag);
  }

  bagConfirm() {
    var bagClass = Object.keys(this.bag);
    var required = Object.values(bagClass).some(function (speClass, index, bagClass) {
      return speClass == '規格';
    });
    if (required) {
      var name_spec = this.itemName;
      var cartSpec = "", cartPrice: number = 0;
      Object.values(bagClass).forEach(bagItem => {
        if (cartSpec == "") {
          cartSpec += this.bag[bagItem].specName;
        } else {
          cartSpec += '_' + this.bag[bagItem].specName;
        }
        name_spec += '_' + this.bag[bagItem].specName;
        cartPrice += parseInt(this.bag[bagItem].price);
      });
      this.checkAmount(name_spec, cartSpec, cartPrice);
      this.router.navigateByUrl('/tabs/(menu:menu)');
    } else {
      alert('請選擇規格');
    }
  }
  checkAmount(name_spec, cartSpec, cartPrice) {
    var cart = this.afDB.list(this.userId + '/cart/' + this.storeId + '/itemId').valueChanges();
    var cartAmount = 0, count = 0, alreadyExist: Boolean = false;//,meunAmount = 0;
    cart.forEach(itemId => {
      itemId.forEach(itemId => {
        if (itemId['itemName'] == this.itemName && itemId['specName'] == cartSpec) {
          count++;
          cartAmount = parseInt(itemId['amount']);
          alreadyExist = true;
        }
      });
      if (count == 1 || !alreadyExist) {
        this.setCartDB(name_spec, cartSpec, cartPrice, cartAmount, alreadyExist);
        count = 3;
      }
    });
  }
  setCartDB(name_spec, cartSpec, cartPrice, cartAmount, alreadyExist) {
    var cart_itemId = this.userId + '/cart/' + this.storeId + '/itemId';
    var nowAmount: number = cartAmount + this.amount;
    if (alreadyExist) { } else {
      this.afDB.list(cart_itemId + '/' + name_spec).set('itemName', this.itemName);
      this.afDB.list(cart_itemId + '/' + name_spec).set('className', this.className);
      this.afDB.list(cart_itemId + '/' + name_spec).set('specName', cartSpec);
      this.afDB.list(cart_itemId + '/' + name_spec).set('price', cartPrice);
    }
    this.afDB.list(cart_itemId + '/' + name_spec).set('amount', nowAmount);
  }

  rmAmount() {
    if (this.amount > 1) {
      this.amount--;
    } else {
      alert('只剩一個了!!!!');
    }
  }
  addAmount() {
    this.amount++;
  }
  //=================================================================
  clickAddSpeClass() {
    if (this.itemName) {
      this.addSpeClass();
    } else {
      this.checkItemName(this.itemName);
    }
  }
  clickAddSpec(itemSpeClass) {
    console.log(itemSpeClass);
    if (this.itemName) {
      this.addSpec(itemSpeClass);
    } else {
      this.checkItemName(this.itemName);
    }
  }
  getItemList() {
    this.menuList.forEach(id => {
      id.forEach(item => {
        this.itemNameList.push(item['name']);
      });
    });
  }
  checkItemName(itemName) {
    if (itemName == '') {
      alert('未輸入商品名稱');
    } else {
      var required = this.itemNameList.some(function (item, index, bagClass) {
        return item == itemName;
      });
      if (required) {
        alert('重複的商品名稱');
      } else { }
    }
  }
  async addSpec(itemSpeClass) {
    console.log(itemSpeClass);
    const alert = await this.alertController.create({
      header: '新增細項',
      inputs: [
        {
          name: 'specName',
          type: 'text',
          placeholder: '大杯'
        },
        {
          name: 'price',
          type: 'tel',
          placeholder: '價格'
        },
      ],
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
            if (data.specName) {
              var itemDBAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName;
              this.getItemDBAddress();
            } else { var itemDBAddress = ''; }
            var currenTime = moment().format('YYYYMMDDHHmmss');
            var itemSpeKey;
            if (itemSpeClass == '規格') {
              itemSpeKey = '規格';
            } else {
              itemSpeKey = itemSpeClass['key'];
              itemSpeClass = itemSpeClass['speClass'];
            }
            if (!data.price) {
              if (itemSpeClass == '規格') { data.price = 1 } else { data.price = 0; }
            }
            //this.setDBspecName(itemDBAddress, data, itemSpeClass);
            this.afDB.list(itemDBAddress).set('name', this.itemName);
            this.afDB.list(itemDBAddress).set('descript', this.descript);
            this.afDB.list(itemDBAddress).set("createTime", parseInt(currenTime));
            this.afDB.list(itemDBAddress + '/specify').set(
              data.specName, {
                'specName': data.specName,
                'speClass': itemSpeClass,
                'speClassKey': itemSpeKey,
                'createTime': parseInt(currenTime),
                'price': parseInt(data.price)
              });
            if (itemSpeClass == '規格') {
              this.itemSpecNameList.forEach(specList => {
                this.specify = specList.filter(spec => spec['speClass'] == '規格');
                console.log('this.specify', this.specify);
                this.checkMinPrice(specList);
              });
            }
            itemSpeClass = '';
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
        {
          name: 'specName',
          type: 'text',
          placeholder: '大杯、中杯、小杯',
          value: oldSpec['specName']
        },
        {
          name: 'price',
          type: 'tel',
          placeholder: '價格',
          value: oldSpec['price']
        },
      ],
      buttons: [
        {
          text: '確定',
          handler: data => {
            if (data.specName) {
              var itemDBAddress = this.itemDBAddress;
              var currenTime = moment().format('YYYYMMDDHHmmss');
            } else {
              var itemDBAddress;
            }
            if (oldSpec['specName'] == data.specName) { } else {
              this.afDB.list(itemDBAddress + '/specify/' + oldSpec['specName']).remove();
              this.afDB.list(itemDBAddress + '/specify').set(
                data.specName, {
                  'specName': data.specName,
                  'speClass': oldSpec['speClass'],
                  'speClassKey': oldSpec['speClassKey'],
                  'createTime': parseInt(currenTime),
                });
            }
            if (!data.price) { data.price = 0; }
            this.afDB.list(itemDBAddress + '/specify/' + data.specName).set('price', parseInt(data.price));
            this.getItemDBAddress();
            oldSpec = '';
          }
        }, {
          text: '刪除',
          handler: data => {
            this.afDB.list(this.itemDBAddress + '/specify/' + oldSpec['specName']).remove();
            if (oldSpec['speClass'] == '規格') {
              this.itemSpecNameList.forEach(specList => {
                this.specify = specList.filter(spec => spec['speClass'] == '規格');
                console.log('this.specify', this.specify);
                this.checkMinPrice(specList);
              });
            }
            console.log('刪除');
          }
        }, {
          text: '取消',
          role: 'cancel',
          cssClass: 'secondary',
          handler: () => {
            console.log('Confirm Cancel');
          }
        }
      ]
    });
    await alert.present();
  }

  checkMinPrice(specList) {
    var spec = specList.filter(spec => spec['speClass'] == '規格');
    var minPrice;
    for (var i = 0; i < spec.length; i++) {
      var now = spec[i]['price'];
      if (i == 0) {
        minPrice = spec[0]['price'];
      } else {
        if (now < minPrice) {
          minPrice = now;
        }
      }
    }
    console.log(minPrice);
    if (minPrice) {
      var itemDBAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName;
      this.afDB.list(itemDBAddress).set('minPrice', minPrice);
    }
  }

  async addSpeClass() {
    var currenTime = moment().format('YYYYMMDDHHmmss');
    const alert = await this.alertController.create({
      header: '新增其他規格',
      inputs: [
        {
          name: 'speClass',
          type: 'text',
          placeholder: '甜度/溫度/辣度/加料'
        },
      ],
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
            if (data.speClass) {
              var key = this.afDB.list(this.itemDBAddress + '/speClass')
                .push({ 'speClass': data.speClass }).key;
              this.afDB.list(this.itemDBAddress + '/speClass/' + key).set('key', key);
            }
          }
        }
      ]
    });
    await alert.present();
  }

  async editSpeClass(old) {
    //console.log('pressSpec', old);
    const alert = await this.alertController.create({
      header: '編輯類別名稱',
      inputs: [
        {
          name: 'speClass',
          type: 'text',
          value: old['speClass']
        },
      ],
      buttons: [
        {
          text: '確定',
          handler: data => {
            this.afDB.list(this.itemDBAddress + '/speClass/' + old['key']).set('speClass', data.speClass);
            this.itemSpecNameList.forEach(specList => {
              var spec = specList.filter(spec => spec['speClassKey'] == old['key']);
              console.log(spec);
              for (var i = 0; i < spec.length; i++) {
                var speccc = spec[i];
                this.afDB.list(this.itemDBAddress + '/specify/' + speccc['specName']).set('speClass', data.speClass);
              }
            });
            old = '';
          }
        }, {
          text: '刪除',
          cssClass: 'secondary',
          handler: () => {
            var itemDBAddress = this.itemDBAddress;
            this.afDB.list(itemDBAddress + '/speClass/' + old['key']).remove();
            this.itemSpecNameList.forEach(specItem => {
              for (var i = 0; i < specItem.length; i++) {
                var spec = specItem[i];
                if (spec['speClass'] == old['speClass']) {
                  this.afDB.list(itemDBAddress + '/specify/' + spec['specName']).remove();
                }
              }
              itemDBAddress = '';
              old = '';
            });
            console.log('Delete clicked', old);
          }
        }, {
          text: '取消',
          role: 'cancel',
          cssClass: 'secondary',
          handler: () => {
            console.log('取消');
          }
        }
      ]
    });
    await alert.present();
  }

  //=================================================================

  saveProduct() {
    console.log('saveProduct', 'itemSpecNameList', Boolean(this.itemSpecNameList));
    if (this.page == 'edit') {
      this.itemSpecNameList.forEach(specList => {
        this.specify = specList.filter(spec => spec['speClass'] == '規格');
        if (this.specify) {
          if (this.specify.length == 0) {
            alert('至少新增一組規格');
          } else {
            if (this.editField == 'desc') {
              this.afDB.list(this.itemDBAddress).set('descript', this.descript);
            }
          }
        }
        this.router.navigateByUrl('/tabs/(menu:menu)');
        console.log('this.specify', this.specify);
      });
    } else if (this.page == 'addProd') { //page=addProd
      if (this.specify) {
        if (this.specify.length == 0) {
          alert('至少新增一組規格');
        } else {
          console.log('this.specify.length', this.specify.length);
          this.router.navigateByUrl('/tabs/(menu:menu)');
        }
      } else {
        alert('沒點add&delete');
      }
    } else {
      console.log(this.page);
    }
  }
  editDesc() {
    this.page = 'edit';
    this.editField = 'desc';
  }

  ionViewWillLeave() {
    this.editField = '';
    this.page = '';
  }
}
