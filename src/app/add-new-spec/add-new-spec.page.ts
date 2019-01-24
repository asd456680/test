import { Component, OnInit } from '@angular/core';
import { AlertController } from '@ionic/angular';
import { AngularFireDatabase } from '@angular/fire/database';
import { Observable } from 'rxjs/Observable';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { NavController } from '@ionic/angular';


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
  bag = [];
  bagSpeClass = [];

  selectName:string;
  selectSpec=[];

  itemSpeClassList: Observable<any[]>;
  itemSpecNameList: Observable<any[]>;
  SpecList = [];

  itemSpecList: Observable<any[]>;
  itemSpeClass: string;


  constructor(public navCtrl: NavController, public alertController: AlertController, private afDB: AngularFireDatabase
    , private route: ActivatedRoute, private router: Router) {

  }

  ngOnInit() {
    console.log('ngOnInit');
    this.SpecList = [];
    this.className = this.route.snapshot.paramMap.get('className');
    this.itemName = this.route.snapshot.paramMap.get('itemName');
    this.itemSpeClassList = this.afDB.list('menuList/' + this.className + '/' + this.itemName + '/speClass').valueChanges();
    this.itemSpecNameList = this.afDB.list('menuList/' + this.className + '/' + this.itemName + '/specify').valueChanges();
  }
  ionViewWillEnter() {
    console.log('ionViewWillEnter');
    this.showSpec();
  }

  showSpec() {
    console.log(this.itemSpeClass, this.itemSpecList);
    console.log('showSpec');
    this.SpecList = [];
    this.itemSpecNameList.forEach(itemSpecNameList => {
      console.log(this.itemSpecNameList);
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


  addToBag(itemSpec) {
    console.log("itemSpec: ", itemSpec);
    var i;
    var bagSpeClass = this.bagSpeClass;
    var bagHasClass = bagSpeClass.some(function (speClass, index, bagSpeClass) {
      console.log('some', speClass, index);
      console.log("bagSpeClass: ", bagSpeClass);
      if (speClass == itemSpec.speClass) { i = index }; console.log(i);
      return speClass == itemSpec.speClass;
    });
    if (!bagHasClass) {//如果沒重複 push
      bagSpeClass.push(itemSpec.speClass);
      this.bag.push(itemSpec);
    }
    else {//如果有重複 取代
      this.bag[i] = itemSpec;
    } console.log(this.bag);
  }

  async addSpec(itemSpeClass) {
    console.log("itemSpeClass", itemSpeClass);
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
            this.afDB.list('menuList/' + this.className + '/' + this.itemName + '/specify/' + data.specName).set('price', data.price);
            this.afDB.list('menuList/' + this.className + '/' + this.itemName + '/specify/' + data.specName).set('speClass', itemSpeClass);
            this.afDB.list('menuList/' + this.className + '/' + this.itemName + '/specify/' + data.specName).set('specName', data.specName);
            //this.navCtrl.navigateRoot(this.navCtrl.getActive().component);
            //this.router.navigateByUrl('/goToSpec/' + this.className + '/' + this.itemName);
          }
        }
      ]
    });
    await alert.present();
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
            this.afDB.list('menuList/' + this.className + '/' + this.itemName + '/speClass').set(data.speClass, data.speClass);

          }
        }
      ]
    });
    await alert.present();
  }

  goToSpec(itemSpeClass) {
    console.log('goToSpec');
    //this.router.navigateByUrl('/addNewProduct/' + this.className);
    this.router.navigateByUrl('/goToSpec/' + this.className + '/' + this.itemName + '/' + itemSpeClass);
  }

  backTo() {
    this.router.navigateByUrl('/addNewProduct/' + this.className);
  }
}
