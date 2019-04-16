import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs/Observable';

import { NativeStorage } from '@ionic-native/native-storage/ngx';
import { NavController } from '@ionic/angular';
import { AlertController } from '@ionic/angular';

import { ActivatedRoute } from '@angular/router';
import { Router } from '@angular/router';

import { AngularFireAuth } from 'angularfire2/auth';
import { AngularFireDatabase } from '@angular/fire/database';

@Component({
  selector: 'app-add-new-product',
  templateUrl: './add-new-product.page.html',
  styleUrls: ['./add-new-product.page.scss'],
})
export class AddNewProductPage implements OnInit {

  itemName: string;
  className: string;
  descript: string;
  userId;
  showPrice: number;
  specQuan: number;


  itemSpecNameList: Observable<any[]>;
  menuClass: Observable<any[]>;
  menuList: Observable<any[]>;

  itemDBAddress;

  //=======================================
  /*
  itemSpeClassList: Observable<any[]>;
  itemSpecNameList: Observable<any[]>;

  itemSpeClass: string;
  itemSpecList: string;
  SpecList = [];
  */
  //================================

  constructor(private navStorage: NativeStorage,
    public navCtrl: NavController, public alertController: AlertController,
    private route: ActivatedRoute, private router: Router,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth) {

  }
  ngOnInit() {
    this.afAuth.authState.subscribe((data) => {
      if (!data) {
        this.router.navigateByUrl('/login');
        console.log('goToLogin');
      }
      var addressNumber = data['email'].indexOf('@');
      this.userId = data['email'].substring(0, addressNumber);
      this.menuClass = this.afDB.list(this.userId + '/menuClass').valueChanges();
      this.menuList = this.afDB.list(this.userId + '/menuList').valueChanges();
      this.className = this.route.snapshot.paramMap.get('className');
      this.itemDBAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName;

    });

    /*
        this.itemSpeClassList = this.afDB.list(this.itemDBAddress + '/speClass').valueChanges();
        this.itemSpecNameList = this.afDB.list(this.itemDBAddress + '/specify').valueChanges();
    this.showSpec();
    */
  }


  addMoreSpec() {
    console.log('addMoreSpec');
    if (this.itemName == undefined || this.itemName == "" || this.itemName == null) {
      console.log(this.itemName);
      alert("商品名稱未輸入");
    } else {
      console.log(this.itemName);
      this.saveProduct();
      this.router.navigateByUrl('/addNewSpec/' + this.className + '/' + this.itemName);
    }
  }

  saveProduct() {
    this.itemSpecNameList = this.afDB.list(this.itemDBAddress + '/specify').valueChanges();
    this.itemSpecNameList.forEach(specList => {
      this.specQuan = 0;
      specList.forEach(spec => {
        this.specQuan++
      });
      this.afDB.list(this.itemDBAddress).set('specQuan', this.specQuan);
    });
    this.afDB.list(this.itemDBAddress).set('name', this.itemName);
    if (this.descript) {
      this.afDB.list(this.itemDBAddress).set("descript", this.descript);
    }
    else {
      this.afDB.list(this.itemDBAddress).set("descript", "");
    }
    //this.afDB.list(this.itemDBAddress).set('showPrice', this.showPrice);

    console.log('saveClass and goToOrder');
  }


  /*
    async addNewSpec() {
      const alert = await this.alertController.create({
        header: 'Alert',
        subHeader: 'Subtitle',
        message: 'This is an alert message.',
        buttons: ['Cancel', 'Open Modal', 'Delete']
      });
      await alert.present();
    }
  
    showSpec() {
      console.log(this.itemSpeClass, this.itemSpecList);
      console.log('showSpec');
      this.SpecList = [];
      this.itemSpecNameList.forEach(itemSpecNameList => {
        console.log(itemSpecNameList);
        for (var i in itemSpecNameList) {
          var count = 0;
          //i=0 {中: {…}, 大: {…}, 小: {…}}
          //i=1 {中辣: {…}, 小辣: {…}}
          for (var j in itemSpecNameList[i]) {
            count++;
            //i=0
            //中: {this.price: 50, speClass: "溫度", this.specName: "中杯"} 0
            //大: {this.price: 60, speClass: "溫度", this.specName: "大杯"} 1
            //小: {this.price: 40, speClass: "溫度", this.specName: "小杯"} 2
            //i=1
            //中辣: {this.price: 0, speClass: "辣度", this.specName: "中辣"} 0
            //小辣: {this.price: 0, speClass: "辣度", this.specName: "小辣"} 1
            if (itemSpecNameList[i].hasOwnProperty(j)) {
              this.SpecList.push(itemSpecNameList[i][j]);
              console.log(this.SpecList);
  
            }
          }
        }
      });
    }
  */
  ionViewWillEnter() {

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
