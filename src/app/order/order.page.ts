import { Component, OnInit } from '@angular/core';

import { NavController } from '@ionic/angular';
import { Storage } from '@ionic/storage';
import { NativeStorage } from '@ionic-native/native-storage/ngx';
let that;

import { AngularFireDatabase } from '@angular/fire/database';
import { Observable } from 'rxjs/Observable';
import { Router } from '@angular/router';


@Component({
  selector: 'app-order',
  templateUrl: './order.page.html',
  styleUrls: ['./order.page.scss'],
})


export class OrderPage implements OnInit {

  className: string;
  itemName: string;
  price: number;

  list = [];

  menuClass: Observable<any[]>;
  menuList: Observable<any[]>;

  dbItemSpecNameList: Observable<any[]>;


  bag = [];

  constructor(public navCtrl: NavController, private storage: Storage,
    private navStorage: NativeStorage, private router: Router,
    private afDB: AngularFireDatabase) {

    this.menuClass = afDB.list('menuClass').valueChanges();
    this.menuList = afDB.list('menuList').valueChanges();

  }


  doRefresh(event) {
    console.log('Begin async operation');
    //alert('doRefresh ');
    this.menuClass = this.afDB.list('menuClass').valueChanges();
    this.menuList = this.afDB.list('menuList').valueChanges();
    //this.getClass();
    //this.getList();

    setTimeout(() => {
      console.log('Async operation has ended');
      event.target.complete();
    }, 2000);
  }

  ngOnInit() {
    //alert('ngOnInit ');

  }

  ionViewDidLoad() {
    //alert('DidLoad');
    /*頁面加載後運行。此事件僅在每個頁面創建時發生一次。
      如果頁面已離開但已緩存，則此事件將不會在後續查看時再次觸發。
      該ionViewDidLoad活動是放置頁面設置代碼的好地方。
    */
    //setItem

  }
  ionViewDidEnter() {
    //alert('DidEnter ');
  }

  ionViewWillEnter() {
    //頁面即將進入並成為活動頁面時運行。
    //==========================================================
    /*
    this.navStorage.setItem('menus', {
      menuClass: ['AAA', 'BBB', 'CCC', 'DDD'],
      menuList:
      {
        AAA: ['a11111111', 'a2222222222', 'a3333333333', 'a3333333333', 'a3333333333', 'a3333333333'],
        BBB: ['b11111111', 'b2222222222', 'b3333333333', 'b3333333333', 'b3333333333', 'b3333333333'],
        CCC: ['c11111111', 'c2222222222', 'c3333333333', 'c3333333333', 'c3333333333', 'c3333333333'],
        DDD: ['d11111111', 'd2222222222', 'd3333333333', 'd3333333333', 'd3333333333', 'd3333333333']
      }
    }).then(
      () => console.log('Stored menus'),
      error => console.error('Error storing item', error)
      );
    */
    //============================================================*/
    //this.getClass();
    //this.getList();
  }
  showList(className) {
    this.list = [];
    this.className = className;
    var menuList = this.afDB.list('menuList/' + className).valueChanges();
    menuList.forEach(allClass => {
      console.log("============================================================")
      console.log("allClass: ", allClass);//milkTea
      this.price = 0;

      allClass.forEach(aClass => {
        var products = [];
        console.log("aClass: ", aClass);//blackTea or greenTea
        this.itemName = aClass["name"];
        //this.showPrice(this.itemName);
        //====================================================
        console.log('showPrice');
        this.dbItemSpecNameList = this.afDB.list('menuList/' + this.className + '/' + this.itemName + '/specify').valueChanges();
        console.log(this.className, this.itemName);
        this.dbItemSpecNameList.forEach(itemSpecNameList => {
          console.log(this.itemName, " :", itemSpecNameList);
          for (var i in itemSpecNameList) {
            var countSpec = 0;
            //i=0 {中: {…}, 大: {…}, 小: {…}}
            //i=1 {中辣: {…}, 小辣: {…}}
            for (var j in itemSpecNameList[i]) {
              countSpec++;
              console.log('speClass(j)', j, itemSpecNameList[i][j]['price']);
              //i=0
              //中: {price: 50, speClass: "規格", specName: "中杯"} 0
              //大: {price: 60, speClass: "規格", specName: "大杯"} 1
              //小: {price: 40, speClass: "規格", specName: "小杯"} 2
              //i=1
              //中辣: {price: 0, speClass: "辣度", specName: "中辣"} 0
              //小辣: {price: 0, speClass: "辣度", specName: "小辣"} 1
              if (itemSpecNameList[i][j]["speClass"] == "規格") {
                var nowPrice = parseInt(itemSpecNameList[i][j]["price"]);
                console.log("是規格", nowPrice, this.price);
                if (countSpec == 1) {
                  this.price = nowPrice;
                  console.log("第一筆", this.price);
                }
                if (nowPrice < this.price) {
                  console.log(nowPrice, "<", this.price);
                  this.price = nowPrice;

                }
              }
            }
            products['price'] = this.price;
          }
        });
        //====================================================
        this.listPush(products);
      });
    });
  }
  listPush(products) {
    products['name'] = this.itemName;
    this.list.push(products);
    console.log("products: ", products);
    console.log("list: ", this.list);
  }
  showPrice(itemName) {
    console.log('showPrice');
    this.dbItemSpecNameList = this.afDB.list('menuList/' + this.className + '/' + itemName + '/specify').valueChanges();
    console.log(this.className, itemName, this.itemName);
    this.dbItemSpecNameList.forEach(itemSpecNameList => {
      console.log(itemSpecNameList);
      for (var i in itemSpecNameList) {
        var count = 0;
        //i=0 {中: {…}, 大: {…}, 小: {…}}
        //i=1 {中辣: {…}, 小辣: {…}}
        for (var j in itemSpecNameList[i]) {
          count++;
          console.log('j', j, itemSpecNameList[i][j]['price']);
          //i=0
          //中: {price: 50, speClass: "溫度", specName: "中杯"} 0
          //大: {price: 60, speClass: "溫度", specName: "大杯"} 1
          //小: {price: 40, speClass: "溫度", specName: "小杯"} 2
          //i=1
          //中辣: {price: 0, speClass: "辣度", specName: "中辣"} 0
          //小辣: {price: 0, speClass: "辣度", specName: "小辣"} 1
          /*
          if (itemSpecNameList[i].hasOwnProperty(j)) {
            this.SpecList.push(itemSpecNameList[i][j]);
          }
          */
          this.price = itemSpecNameList[i][j]['price'];
        }
      }
    });
  }


  addToCart(itemName) {
    var menuList = this.afDB.list('menuList/' + this.className).valueChanges();
    menuList.forEach(allClass => {
      console.log("allClass: ", allClass);
      allClass.forEach(aClass => {
        if (itemName == aClass["name"]) {
          this.bag.push(aClass["name"]);
          console.log("bag: ", this.bag);
        }
      });
    });
  }

  addClass(i) {
    //this.navCtrl.navigateForward('/addNewClass');
    console.log('Open AddNewClassPage');
  }

  addItem() {
    console.log('Open AddNewProductPage');
    this.router.navigateByUrl('/addNewProduct/' + this.className);
  }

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
      data => this.menuList = data.menuList,
      error => console.error(error)
      );
  }
}