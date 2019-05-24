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

  itemName: string;
  className: string;
  speClass: string;
  specName: string;
  price: number;
  itemSpec;

  bag = [];
  bagClass = [];
  oldSelectButton = [];


  cart: Observable<any[]>;
  itemSpeClassList: Observable<any[]>;
  itemSpecNameList: Observable<any[]>;
  itemDetail: Observable<any[]>;
  menuList: Observable<any[]>;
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
      //this.SpecList = [];
      this.storeId = this.userId;
      this.className = this.route.snapshot.paramMap.get('className');
      this.itemName = this.route.snapshot.paramMap.get('itemName');
      this.itemDBAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName;
      this.itemSpeClassList = this.afDB.list(this.itemDBAddress + '/speClass').valueChanges();
      this.itemSpecNameList = this.afDB.list(this.itemDBAddress + '/specify').valueChanges();

    });
    if (this.oldSelectButton) {
      this.oldSelectButton['color'] = 'light';
    }
  }

  ionViewWillEnter() {
    console.log('ionViewWillEnter');
    this.bagClass = [];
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
  //==========

  addToBag(itemSpec, selectButton) {
    //console.log("加進來的規格: ", itemSpec);
    //console.log("背包目前有的類別", this.bagClass);
    if (selectButton.color == 'light') {
      //console.log("選定");
      selectButton.color = 'danger';
      this.bag[itemSpec.speClass] = itemSpec;
      //===============背包有沒有這個類別================
      var bagHasClass = this.bagClass.some(function (speClass, index, bagClass) {
        return speClass == itemSpec.speClass;
      });
      if (bagHasClass) {
        if (this.oldSelectButton[itemSpec.speClass] == selectButton) {
          this.oldSelectButton[itemSpec.speClass].color = 'danger';
        } else {
          this.oldSelectButton[itemSpec.speClass].color = 'light';
        }
      } else {
        this.bagClass.push(itemSpec.speClass);
      }
      //==============================================
    }
    else {
      console.log("取消");
      delete this.bag[itemSpec.speClass];
      this.bagClass = this.bagClass.filter(function (speClass, index, bagClass) {
        return speClass != itemSpec.speClass;
      });
      selectButton.color = 'light';
    }
    this.oldSelectButton[itemSpec.speClass] = selectButton;
    //this.bagConfirm();
  }

  bagConfirm() {
    var cartDBAddress = this.userId + '/cart/' + this.storeId + '/itemId';
    var cartSpec = "", cartPrice: number = 0;
    this.bagClass.forEach(bagItem => {
      if (cartSpec == "") {
        cartSpec += this.bag[bagItem].specName;
      } else {
        cartSpec += '/' + this.bag[bagItem].specName;
      }
      cartPrice += parseInt(this.bag[bagItem].price);
    });
    var key = this.afDB.list(cartDBAddress).push({
      itemName: this.itemName,
      specName: cartSpec,
      price: cartPrice,
      amount: 1
    }).key;
    console.log(key);
    this.afDB.list(cartDBAddress + '/' + key).set('key', key);
    this.presentToast();
  }

  async presentToast() {
    const toast = await this.toastController.create({
      //position: 'middle',      
      message: '可至購物車「修改、刪除」',
      duration: 1500
    });
    toast.present();
  }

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

  async editSpeClass(itemSpeClass) {
    var oldSpeClass = itemSpeClass;
    console.log('pressSpec', itemSpeClass);
    const alert = await this.alertController.create({
      header: '修改規格名稱',
      inputs: [
        {
          name: 'speClass',
          type: 'text',
          value: itemSpeClass
        },
      ],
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
            this.afDB.list(this.itemDBAddress + '/speClass/' + oldSpeClass).remove();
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
        }
      ]
    });
    await alert.present();
  }

  async addSpeClass() {
    const alert = await this.alertController.create({
      header: '新增其他規格',
      inputs: [
        {
          name: 'speClass',
          type: 'text',
          placeholder: '辣度/甜度'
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
            this.speClass = data.speClass;
            this.afDB.list(this.itemDBAddress).set('name', this.itemName);
            this.afDB.list(this.itemDBAddress + '/speClass').set(data.speClass, data.speClass);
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

  async editSpec(specItem) {
    var oldSpec = specItem;
    const alert = await this.alertController.create({
      header: '修改細項',
      inputs: [
        {
          name: 'specName',
          type: 'text',
          placeholder: '大杯',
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
          text: '取消',
          role: 'cancel',
          cssClass: 'secondary',
          handler: () => {
            console.log('Confirm Cancel');
          }
        }, {
          text: '確定',
          handler: data => {
            this.afDB.list(this.itemDBAddress + '/specify/' + oldSpec['specName']).remove();
            this.afDB.list(this.itemDBAddress).set('name', this.itemName);
            this.afDB.list(this.itemDBAddress + '/specify/' + data.specName).set('price', parseInt(data.price));
            this.afDB.list(this.itemDBAddress + '/specify/' + data.specName).set('speClass', specItem['speClass']);
            this.afDB.list(this.itemDBAddress + '/specify/' + data.specName).set('specName', data.specName);
          }
        }
      ]
    });
    await alert.present();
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
            this.afDB.list(this.itemDBAddress).set('name', this.itemName);
            this.afDB.list(this.itemDBAddress + '/specify/' + data.specName).set('price', parseInt(data.price));
            this.afDB.list(this.itemDBAddress + '/specify/' + data.specName).set('speClass', itemSpeClass);
            this.afDB.list(this.itemDBAddress + '/specify/' + data.specName).set('specName', data.specName);
            if (itemSpeClass == '規格') {
              this.menuList = this.afDB.list(this.userId + '/menuList/' + this.className).valueChanges();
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



  //======================沒用到的方法========================
  /*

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
    this.router.navigateByUrl('/addNewProduct/' + this.className);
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

 */
  doRefresh(event) {
    console.log('Begin async operation');
    setTimeout(() => {
      console.log('Async operation has ended');
      event.target.complete();
    }, 2000);
  }
}