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
  selector: 'app-add-new-product',
  templateUrl: './add-new-product.page.html',
  styleUrls: ['./add-new-product.page.scss'],
})
export class AddNewProductPage implements OnInit {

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
              console.log(item);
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
      alert('請輸入商品名稱');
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
            this.currenTime = moment().format('YYYYMMDDHHmmss');
            if (itemSpeClass == '規格') { } else {
              itemSpeClass = itemSpeClass['speClass'];
            }
            var itemDBAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName;
            //this.setDBspecName(itemDBAddress, data, itemSpeClass);
            this.afDB.list(itemDBAddress).set('name', this.itemName);
            this.afDB.list(itemDBAddress).set('descript', this.descript);
            this.afDB.list(itemDBAddress).set("createTime", parseInt(this.currenTime));

            this.afDB.list(itemDBAddress + '/specify/' + data.specName).set('specName', data.specName);
            this.afDB.list(itemDBAddress + '/specify/' + data.specName).set('speClass', itemSpeClass);
            this.afDB.list(itemDBAddress + '/specify/' + data.specName).set('price', parseInt(data.price));
            this.afDB.list(itemDBAddress + '/specify/' + data.specName).set('createTime', parseInt(this.currenTime));
            this.getItemDBAddress();

            if (itemSpeClass == '規格') {
              this.specify.push({
                'specName': data.specName,
                'speClass': itemSpeClass,
                'price': parseInt(data.price)
              });

              this.itemSpecNameList.forEach(specList => {
                this.checkMinPrice(specList);
              });

              /*
              this.menuList.forEach(itemClass => {
                itemClass.forEach(item => {
                  this.checkMinPrice(item);
                });
              });
              this.menuList.forEach(itemClass => {
                itemClass.forEach(item => {
                  if (item['name'] == this.itemName) {
                    this.checkMinPrice();
                  }
                });
              });
              */
            }
          }
        }
      ]
    });
    await alert.present();
  }

  async editSpec(oldSpec) {
    console.log(oldSpec);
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
            var itemDBAddress = this.itemDBAddress;
            this.afDB.list(itemDBAddress + '/specify/' + oldSpec['specName']).remove();
            this.afDB.list(itemDBAddress + '/specify/' + data.specName).set('specName', data.specName);
            this.afDB.list(itemDBAddress + '/specify/' + data.specName).set('speClass', oldSpec['speClass']);
            this.afDB.list(itemDBAddress + '/specify/' + data.specName).set('price', parseInt(data.price));
            oldSpec = '';
          }
        }, {
          text: '刪除',
          handler: data => {
            this.afDB.list(this.itemDBAddress + '/specify/' + oldSpec['specName']).remove();
            if (oldSpec['speClass'] == '規格') {
              this.itemSpecNameList.forEach(specList => {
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
    /*=========
    var minPrice;
    var spec = Object.values(item['specify']).filter(spec => spec['speClass'] == '規格');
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
    if (item['price'] != minPrice) {
      var itemDBAddress = this.userId + '/menuList/' + this.className + '/' + item['name'];
      this.afDB.list(itemDBAddress).set('price', minPrice);
    }
    */
  }

  async addSpeClass() {
    this.getItemDBAddress();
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
            // this.afDB.list(this.itemDBAddress + '/speClass').set(data.speClass, data.speClass);
            //this.afDB.list(this.itemDBAddress + '/speClass').push(data.speClass);

            var key = this.afDB.list(this.itemDBAddress + '/speClass').push({
              'speClass': data.speClass
            }).key;
            this.afDB.list(this.itemDBAddress + '/speClass/' + key).set('key', key);

          }
        }
      ]
    });
    await alert.present();
  }

  async editSpeClass(old) {
    console.log('pressSpec', old);
    //this.getItemDBAddress();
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
            this.itemSpecNameList.forEach(specItem => {
              for (var i = 0; i < specItem.length; i++) {
                var spec = specItem[i];
                if (spec['speClass'] == old['speClass']) {
                  this.afDB.list(this.itemDBAddress + '/specify/' + spec['specName']).set('speClass', data.speClass);
                }
              }
              this.ngOnInit();
            });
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
              this.ngOnInit();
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

    if (this.page == 'edit') {
      this.afDB.list(this.itemDBAddress).set('descript', this.descript);
      this.router.navigateByUrl('/tabs/(menu:menu)');
    } else {//page=addProd
      //console.log(this.specify.length);
      if (this.specify.length == 0) {
        alert('至少輸入一組規格');
      } else {


        
        this.afDB.list(this.itemDBAddress).set("createTime", parseInt(this.currenTime));
        this.router.navigateByUrl('/tabs/(menu:menu)');
      }
    }
  }

  editDesc() {
    this.page = 'edit';
    this.editField = 'desc';
  }

  ionViewWillLeave() {
    this.editField = '';
  }



  /*=================================navStorage.setItem========================================================
      this.navStorage.setItem('menus', {
        menuList: this.menuList
      }).then(
        () => console.log('Stored New menus'),
        error => console.error('Error storing item', error)
        );
     ======================================================================================== */

  /*
  getClass() {
    this.navStorage.getItem('menus')
      .then(
      data => this.menuClass = data.menuClass,
      error => console.error(error)
      );
  }
  getList() {
    this.navStorage.getItem('menus')
      .then(
      data => this.menuList.push(data.menuList),
      error => console.error(error)
      );
  }
*/
}
