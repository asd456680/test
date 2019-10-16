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


@Component({
  selector: 'app-add-new-spec',
  templateUrl: './add-new-spec.page.html',
  styleUrls: ['./add-new-spec.page.scss'],
})
export class AddNewSpecPage implements OnInit {

  className: string;
  itemName: string;
  descript: string;
  //itemName: string;
  //descript: string;
  specify = [];
  speClass = [];
  specName = [];
  price: number;
  itemSpec;
  amount = 1;

  bag = [];
  //edit   4    addProd  7    addToCart   9
  page = 'addToCart';
  edit = '';

  cart: Observable<any[]>;
  itemSpeClassList: Observable<any[]>;
  itemSpecNameList: Observable<any[]>;
  itemDetail: Observable<any[]>;
  menuList: Observable<any[]>;
  menuClass: Observable<any[]>;
  itemDBAddress;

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
      // addProd  /className  addToCart  /className/itemName    edit   /4  
      this.menuClass = this.afDB.list(this.userId + '/menuClass').valueChanges();
      this.menuList = this.afDB.list(this.userId + '/menuList/' + this.className).valueChanges();
      if (this.itemName) {
        this.getItemDBAddress();
        this.menuList.forEach(item => {
          item.forEach(item => {
            if (item['name'] == this.itemName) {
              if (item['descript'] == '') {
                this.descript = '';
              } else {
                this.descript = item['descript'];
              }
            }
          });
        });
        if (page) {
          this.page = 'edit';
        } else {
          this.page = 'addToCart';
        }
      } else {
        this.itemName = '';
        this.descript = '';
        this.page = 'addProd';
      }
    });
  }


  //=============================================================
  editDesc() {
    this.page = 'edit';
    this.edit = 'desc';
  }
  //==========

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
      var cart_itemId = this.userId + '/cart/' + this.storeId + '/itemId';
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
      var cart = this.afDB.list(cart_itemId).valueChanges();
      this.checkAmount(cart, name_spec, cartSpec, cartPrice);
      this.router.navigateByUrl('/tabs/(menu:menu)');
    } else {
      alert('請選擇規格');
    }
  }

  checkAmount(cart, name_spec, cartSpec, cartPrice) {
    var cartAmount = 0, count = 0, alreadyExist: Boolean = false;//,meunAmount = 0;
    cart.forEach(itemId => {
      itemId.forEach(itemId => {
        if (itemId['itemName'] == this.itemName && itemId['specName'] == cartSpec) {//同名不同規格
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
    if (alreadyExist) {

    } else {
      this.afDB.list(cart_itemId + '/' + name_spec).set('itemName', this.itemName);
      this.afDB.list(cart_itemId + '/' + name_spec).set('className', this.className);
      this.afDB.list(cart_itemId + '/' + name_spec).set('specName', cartSpec);
      this.afDB.list(cart_itemId + '/' + name_spec).set('price', cartPrice);
    }
    this.afDB.list(cart_itemId + '/' + name_spec).set('amount', nowAmount);
    //this.presentToast();
  }

  rmAmount() {
    if (this.amount > 1) {
      this.amount--;
    } else {
      alert('只剩一個了!!!!');
    }
    console.log('rmAmount', this.amount);
  }
  addAmount() {
    this.amount++;
    console.log('addAmount', this.amount);
  }

  async presentToast() {
    const toast = await this.toastController.create({
      //position: 'middle',      
      message: '可至購物車「編輯、刪除」',
      duration: 1500
    });
    toast.present();
  }

  getItemDBAddress() {
    this.itemDBAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName;
    this.itemSpeClassList = this.afDB.list(this.itemDBAddress + '/speClass').valueChanges();
    this.itemSpecNameList = this.afDB.list(this.itemDBAddress + '/specify').valueChanges();
  }

  setDBSpecify(data, itemSpeClass) {
    this.afDB.list(this.itemDBAddress + '/specify/' + data.specName).set('price', parseInt(data.price));
    this.afDB.list(this.itemDBAddress + '/specify/' + data.specName).set('speClass', itemSpeClass);
    this.afDB.list(this.itemDBAddress + '/specify/' + data.specName).set('specName', data.specName);
  }


  async editSpeClass(itemSpeClass) {
    console.log('pressSpec', itemSpeClass);
    //this.getItemDBAddress();
    const alert = await this.alertController.create({
      header: '編輯規格名稱',
      inputs: [
        {
          name: 'speClass',
          type: 'text',
          value: itemSpeClass
        },
      ],
      buttons: [
        {
          text: '確定',
          handler: data => {
            this.afDB.list(this.itemDBAddress + '/speClass/' + itemSpeClass).remove();
            this.afDB.list(this.itemDBAddress + '/speClass').set(data.speClass, data.speClass);
            this.itemSpecNameList.forEach(specItem => {
              for (var i = 0; i < specItem.length; i++) {
                var spec = specItem[i];
                if (spec['speClass'] == itemSpeClass) {
                  this.afDB.list(this.itemDBAddress + '/specify/' + spec['specName']).set('speClass', data.speClass);
                }
              }
              itemSpeClass = '';
              this.ngOnInit();
            });
          }
        }, {
          text: '刪除',
          cssClass: 'secondary',
          handler: () => {
            this.afDB.list(this.itemDBAddress + '/speClass/' + itemSpeClass).remove();
            this.itemSpecNameList.forEach(specItem => {
              for (var i = 0; i < specItem.length; i++) {
                var spec = specItem[i];
                if (spec['speClass'] == itemSpeClass) {
                  this.afDB.list(this.itemDBAddress + '/specify/' + spec['specName']).remove();
                }
              }
              itemSpeClass = '';
              this.ngOnInit();
            });
            console.log('Delete clicked', itemSpeClass);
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
            this.specify.push(data.speClass);
            console.log(this.speClass);
            this.afDB.list(this.itemDBAddress + '/speClass').set(data.speClass, data.speClass);
          }
        }
      ]
    });
    await alert.present();
  }

  async editSpec(specItem) {
    var oldSpec = specItem;
    const alert = await this.alertController.create({
      header: '編輯細項',
      inputs: [
        {
          name: 'specName',
          type: 'text',
          placeholder: '大杯、中杯、小杯',
          value: specItem['specName']
        },
        {
          name: 'price',
          type: 'tel',
          placeholder: '價格',
          value: specItem['price']
        },
      ],
      buttons: [
        {
          text: '確定',
          handler: data => {
            this.afDB.list(this.itemDBAddress + '/specify/' + oldSpec['specName']).remove();
            this.afDB.list(this.itemDBAddress).set('name', this.itemName);
            this.setDBSpecify(data, specItem['speClass']);
          }
        }, {
          text: '刪除',
          handler: data => {
            this.afDB.list(this.itemDBAddress + '/specify/' + oldSpec['specName']).remove();
            if (oldSpec['speClass'] == '規格') {
              this.menuList.forEach(itemClass => {
                itemClass.forEach(item => {
                  var minPrice = this.checkMinPrice(this.className, item);
                  console.log(item['name'], 'minPrice', minPrice);
                });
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

  async addSpec(itemSpeClass) {
    this.getItemDBAddress();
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
            this.setNameDesc();
            this.setDBSpecify(data, itemSpeClass);
            if (itemSpeClass == '規格') {
              this.menuList.forEach(itemClass => {
                itemClass.forEach(item => {
                  var minPrice = this.checkMinPrice(this.className, item);
                  console.log(item['name'], 'minPrice', minPrice);
                });
              });
            }
          }
        }
      ]
    });
    await alert.present();
  }

  setNameDesc() {
    this.afDB.list(this.itemDBAddress).set('name', this.itemName);
    if (this.descript) {
      this.afDB.list(this.itemDBAddress).set('descript', this.descript);
    } else {
      this.afDB.list(this.itemDBAddress).set('descript', '');
    }
  }

  checkMinPrice(className, item) {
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
      console.log(spec.length);
    }
    var itemDBAddress = this.userId + '/menuList/' + className + '/' + item['name'];
    if (item['price'] != minPrice) {
      this.afDB.list(itemDBAddress).set('price', minPrice);
    }
  }

  async SyncSpec() {
    const alert = await this.alertController.create({
      header: '同步此規格至「' + this.className + '」分類',
      buttons: [
        {
          text: '取消',
          role: 'cancel',
          cssClass: 'secondary',
          handler: () => {
            console.log('取消');
          }
        }, {
          text: '確定同步',
          handler: data => {
            var speClass, specify, price, name = [], count = 0;
            this.menuList.forEach(item => {
              for (var i = 0; i < item.length; i++) {
                var itemId = item[i];
                price = itemId['price'];
                name.push(itemId['name']);
                if (itemId['name'] == this.itemName) {
                  count++;
                  speClass = itemId['speClass'];
                  specify = itemId['specify'];
                  console.log(itemId['name'], '==', count, this.itemName, speClass, specify);
                }
              }
              console.log(count);
              if (count == 1) {
                this.updateSpec(name, speClass, specify, price);
              }
            });
            console.log('已同步「' + this.itemName + '」的規格到「' + this.className + '」下所有商品');
          }
        }
      ]
    });
    await alert.present();
  }

  updateSpec(name, speClass, specify, price) {
    console.log('updateSpec', name, speClass, specify, price);
    name.forEach(name => {
      console.log(name);
      this.afDB.list(this.userId + '/menuList/' + this.className + '/' + name).set('specify', specify);
      if (speClass) {
        this.afDB.list(this.userId + '/menuList/' + this.className + '/' + name).set('speClass', speClass);
      }
      this.afDB.list(this.userId + '/menuList/' + this.className + '/' + name).set('price', price);
    });
  }

  saveProduct(){
          this.router.navigateByUrl('/tabs/(menu:menu)');

  }

  //======================沒用到的方法========================
  /*
  
  async chooseSpeClassAction(itemSpeClass) {
    const actionSheet = await this.actionSheetController.create({
      header: itemSpeClass,
      buttons: [{
        text: '刪除',
        role: 'destructive',
        icon: 'trash',
        handler: () => {
          this.deleteSpeClass(itemSpeClass);
        }
      }, {
        text: '編輯',
        icon: 'md-create',
        handler: () => {
          this.editSpeClass(itemSpeClass);
        }
      }, {
        text: '取消',
        icon: 'close',
        role: 'cancel',
        handler: () => {
          console.log('Cancel clicked', itemSpeClass);
        }
      }]
    });
    await actionSheet.present();
  }
  
  
  async deleteSpec(specItem) {
    var oldSpec = specItem;
    const alert = await this.alertController.create({
      header: '確定刪除「' + specItem['specName'] + '」？',
      buttons: [
        {
          text: '取消',
          role: 'cancel',
          cssClass: 'secondary',
          handler: () => {
            console.log('取消');
          }
        }, {
          text: '確定',
          handler: data => {
            this.afDB.list(this.itemDBAddress + '/specify/' + oldSpec['specName']).remove();
            console.log('刪除');
          }
        }
      ]
    });
    await alert.present();
  }
  
  async chooseSpecAction(specItem) {
    const actionSheet = await this.actionSheetController.create({
      header: specItem['specName'],
      buttons: [{
        text: '刪除',
        role: 'destructive',
        icon: 'trash',
        handler: () => {
          this.deleteSpec(specItem);
        }
      }, {
        text: '編輯',
        icon: 'md-create',
        handler: () => {
          this.editSpec(specItem);
        }
      }, {
        text: '取消',
        icon: 'close',
        role: 'cancel',
        handler: () => {
          console.log('Cancel clicked', specItem);
        }
      }]
    });
    await actionSheet.present();
  }
  
  async deleteSpeClass(itemSpeClass) {
    var oldSpeClass = itemSpeClass;
    const alert = await this.alertController.create({
      header: '確定刪除「' + itemSpeClass + '」？',
      buttons: [
        {
          text: '取消',
          role: 'cancel',
          cssClass: 'secondary',
          handler: () => {
            console.log('取消');
          }
        }, {
          text: '確定',
          handler: data => {
            this.afDB.list(this.itemDBAddress + '/speClass/' + itemSpeClass).remove();
            this.itemSpecNameList.forEach(specItem => {
              for (var i = 0; i < specItem.length; i++) {
                var spec = specItem[i];
                if (spec['speClass'] == itemSpeClass) {
                  this.afDB.list(this.itemDBAddress + '/specify/' + spec['specName']).remove();
                }
              }
              itemSpeClass = '';
              this.ngOnInit();
            });
            console.log('Delete clicked', itemSpeClass);
          }
        }
      ]
    });
    await alert.present();
  }
  
  
  
  
  
  checkSpecQuan() {
    this.itemSpecNameList.forEach(specList => {
      var specQuan = 0;
      specList.forEach(spec => {
        specQuan++;
      });
      console.log('checkSpecQuan', specQuan);
      this.afDB.list(this.itemDBAddress).set('specQuan', specQuan);
    });
  }
  
  
    backTo() {
    this.router.navigateByUrl('/addProduct/' + this.className);
  }
  
  showSpec() {
    console.log(this.itemSpeClass, this.itemSpecList);
    console.log('showSpec');
    this.SpecList = [];
    this.itemSpecNameList.forEach(itemSpecNameList => {
      //console.log(this.itemSpecNameList);
      console.log(itemSpecNameList);
      for (var i in itemSpecNameList) {
        var count = 0;
        //i=0 {中: {…}, 大: {…}, 小: {…}}
        //i=1 {中辣: {…}, 小辣: {…}}
        for (var j in itemSpecNameList[i]) {
          count++;
          //i=0
          //中: {price: 50, speClass: "溫度", specName: "中杯"} 0
          //大: {price: 60, speClass: "溫度", specName: "大杯"} 1
          //小: {price: 40, speClass: "溫度", specName: "小杯"} 2
          //i=1
          //中辣: {price: 0, speClass: "辣度", specName: "中辣"} 0
          //小辣: {price: 0, speClass: "辣度", specName: "小辣"} 1
          if (itemSpecNameList[i].hasOwnProperty(j)) {
            this.SpecList.push(itemSpecNameList[i][j]);
          }
        }
      }
    });
  }
  
    addMoreSpec() {
    console.log('addMoreSpec', Boolean(this.itemName));
    if (!this.itemName) {
      console.log(this.itemName);
      alert("商品名稱未輸入");
    } else {
      console.log(this.itemName);
      this.saveProduct();
      this.router.navigateByUrl('/addNewSpec/' + this.className + '/' + this.itemName);
    }
  }
  */
}