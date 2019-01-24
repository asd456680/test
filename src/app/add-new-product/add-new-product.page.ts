import { Component, OnInit } from '@angular/core';

import { NativeStorage } from '@ionic-native/native-storage/ngx';
import { NavController } from '@ionic/angular';
//import { Storage } from '@ionic/storage';
import { ActivatedRoute } from '@angular/router';
import { AngularFireDatabase } from '@angular/fire/database';
import { Observable } from 'rxjs/Observable';
import { Router } from '@angular/router';


let that;

@Component({
  selector: 'app-add-new-product',
  templateUrl: './add-new-product.page.html',
  styleUrls: ['./add-new-product.page.scss'],
})
export class AddNewProductPage implements OnInit {

  itemName: string;
  className: string;
  descript: string;
  menuClass: Observable<any[]>;
  menuList: Observable<any[]>;
  showPrice: number;

  constructor(private navStorage: NativeStorage, public navCtrl: NavController,
    private route: ActivatedRoute, private afDB: AngularFireDatabase, private router: Router) {
    that = this;

  }

  ngOnInit() {
    this.menuClass = this.afDB.list('menuClass').valueChanges();
    this.menuList = this.afDB.list('menuList').valueChanges();
    /*
    this.getClass();
    this.getList();
    */
    this.className = this.route.snapshot.paramMap.get('className');
  }

  ionViewWillEnter() {

  }

  goToSpec() {
    //this.router.navigateByUrl('/addNewSpec/' + this.className);
    this.router.navigateByUrl('/addNewSpec/' + this.className + '/' + this.itemName);

  }

  saveProduct() {
    var className = this.className;
    var itemName = this.itemName;
    var descript = this.descript;
    var showPrice = this.showPrice;
    this.afDB.list('menuList/' + className + '/' + itemName).set('name', itemName);
    this.afDB.list('menuList/' + className + '/' + itemName).set('showPrice', showPrice);
    if (descript) {
      this.afDB.list('menuList/' + className + '/' + itemName).set("descript", descript);
    }
    else {
      this.afDB.list('menuList/' + className + '/' + itemName).set("descript", "");
    }

    //this.afDB.list('menuList/' + this.className + '/' + itemName + '/speClass').set("規格", "規格");

    //this.afDB.list('menuList/' + className + '/' + itemName).set("specify", specify);
    //this.afDB.list('menuList/' + className + '/' + itemName).set("picture", picture);

    /*=================================navStorage.setItem========================================================
        this.navStorage.setItem('menus', {
          menuList: this.menuList
        }).then(
          () => console.log('Stored New menus'),
          error => console.error('Error storing item', error)
          );
       ======================================================================================== */

    console.log('saveClass and goToOrder');

  }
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
