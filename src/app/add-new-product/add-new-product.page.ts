import { Component, OnInit } from '@angular/core';

import { NativeStorage } from '@ionic-native/native-storage/ngx';
import { NavController } from '@ionic/angular';
import { Storage } from '@ionic/storage';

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
    private storage: Storage) {
    that = this;
  }

  ngOnInit() {
    this.storage.get('className').then((val) => {
      this.className = val;
    });
    this.navStorage.getItem('menus')
      .then(
      data => this.menuClass = data.menuClass,//console.log(data),
      error => console.error(error)
      );
    alert('menuClass is ' + this.menuClass);

    this.navStorage.getItem('menus')
      .then(
      data => this.menuList = data.menuList,
      error => console.error(error)
      );
    alert('menuList is ' + this.menuList);

    alert('2. menuClass is ' + this.menuClass);
    alert('2. menuList is ' + this.menuList);

  }

  ionViewWillEnter() {
    
  }

  saveProduct() {

    alert('2 .' + this.menuList);

    for (var i = 0; i < this.menuClass.length; i++) {
      if (this.className == this.menuList[i][0]) {
        this.menuList[i].push(this.itemName);
        alert('3 .for裡 ' + this.menuList[i]);
      }
    }
    alert('4 .' + this.menuList);

    this.navStorage.setItem('menus', {
      menuList: this.menuList
    }).then(
      () => console.log('Stored New menus'),
      error => console.error('Error storing item', error)
      );
    console.log('saveClass and goToOrder');

  }
}
