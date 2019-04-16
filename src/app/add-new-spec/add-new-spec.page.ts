import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { NavController } from '@ionic/angular';

import { AlertController } from '@ionic/angular';

import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

import { AngularFireAuth } from 'angularfire2/auth';
import { AngularFireDatabase } from '@angular/fire/database';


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
  menuList: Observable<any[]>;

  itemDBAddress;

  userId;
  storeId;

  //==========沒用到的變數============
  /*
  itemSpeClass: string;
  itemSpecList: string;
  SpecList = [];
  bagSpeClass = {};
  */
  //================================

  constructor(public navCtrl: NavController, public alertController: AlertController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private route: ActivatedRoute, private router: Router) {

  }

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
    var cartSpec = "";
    var cartPrice: number = 0;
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
      spec: cartSpec,
      price: cartPrice,
      amount: 1
    }).key;
    console.log(key);
    this.afDB.list(cartDBAddress + '/' + key).set('key', key);
  }


  async addSpec(itemSpeClass) {
    const alert = await this.alertController.create({
      header: '新增規格',
      inputs: [
        {
          name: 'specName',
          type: 'text',
          placeholder: '大杯'
        },
        {
          name: 'price',
          type: 'number',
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
            this.itemSpecNameList.forEach(specList => {
              var specQuan = 0;
              specList.forEach(spec => {
                specQuan++;
              });
              this.afDB.list(this.itemDBAddress).set('specQuan', specQuan);
              console.log('正確的規格數量', specQuan);
            });
            this.afDB.list(this.itemDBAddress).set('name', this.itemName);
            this.afDB.list(this.itemDBAddress + '/specify/' + data.specName).set('price', data.price);
            this.afDB.list(this.itemDBAddress + '/specify/' + data.specName).set('speClass', itemSpeClass);
            this.afDB.list(this.itemDBAddress + '/specify/' + data.specName).set('specName', data.specName);
            this.setShowPrice(data.price, data.specName);
          }
        }
      ]
    });
    await alert.present();
  }


  setShowPrice(price, specName) {
    this.menuList = this.afDB.list(this.userId + '/menuList/' + this.className).valueChanges();
    this.menuList.forEach(classList => {
      //classList =>
      //0: {descript: "", name: "qqq", price: 30, spec: "30", specQuan: 2, …}
      //1: {name: "ttt", price: "50", spec: "50", specQuan: 2, specify: {…}}
      classList.forEach(item => {
        //item =>{descript: "", name: "qqq", price: 30, spec: "30", specQuan: 2, …}
        console.log('===============================');
        if (item['name'] == this.itemName) {
          //console.log("item['specQuan']=", item['specQuan']);
          if (item['specQuan'] == 0) { //新建商品,此為第一筆,直接加
            this.afDB.list(this.itemDBAddress).set('price', price);
            this.afDB.list(this.itemDBAddress).set('spec', specName);
          } else {
            var specList = Object.values(item['specify']);
            var countSpec = 0;
            specList.forEach(spec => {
              /* spec =>
                { price: "30", speClass: "規格", specName: "30" }
                { price: "50", speClass: "規格", specName: "50" }
                { price: "60", speClass: "規格", specName: "60" }
              */
              if (spec['speClass'] == '規格') {
                countSpec++;
                var specPrice = parseInt(spec['price']);
                var specSpecName = spec['specName'];
                var showPrice = parseInt(item['price']);
                if (showPrice > specPrice) {
                  this.afDB.list(this.itemDBAddress).set('price', specPrice);
                  this.afDB.list(this.itemDBAddress).set('spec', specSpecName);
                  console.log(showPrice, '>', specPrice);
                } else {
                  console.log(showPrice, '<=', specPrice);
                }
                console.log('countSpec', countSpec);
              }
            });
            console.log('================================');
          }
        }
      });
    });
  }

  async addSpeClass() {
    const alert = await this.alertController.create({
      header: '新增規格',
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




  //======================沒用到的方法========================
  /*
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
  doRefresh(event) {
    console.log('Begin async operation');
    this.showSpec();
    setTimeout(() => {
      console.log('Async operation has ended');
      event.target.complete();
    }, 2000);
  }
 */
}