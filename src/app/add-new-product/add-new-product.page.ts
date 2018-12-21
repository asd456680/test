import { Component, OnInit } from '@angular/core';

import { NativeStorage } from '@ionic-native/native-storage/ngx';
import { NavController } from '@ionic/angular';
//import { Storage } from '@ionic/storage';
import { ActivatedRoute } from '@angular/router';


let that;

@Component({
  selector: 'app-add-new-product',
  templateUrl: './add-new-product.page.html',
  styleUrls: ['./add-new-product.page.scss'],
})
export class AddNewProductPage implements OnInit {
  public menuClass = [];
  public menuList = [];
  itemName: string;
  className: string;


  constructor(private navStorage: NativeStorage, public navCtrl: NavController,
    private route: ActivatedRoute) {
    that = this;
  }

  ngOnInit() {
    /*
    this.getClass();
    this.getList();
    */
    this.className = this.route.snapshot.paramMap.get('className');
  }

  ionViewWillEnter() {

  }

  saveProduct() {
    /*
        this.navStorage.setItem('menus', {
          menuList: this.menuList
        }).then(
          () => console.log('Stored New menus'),
          error => console.error('Error storing item', error)
          );
        */

    console.log('saveClass and goToOrder');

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
      data => this.menuList.push(data.menuList),
      error => console.error(error)
      );
  }

}
