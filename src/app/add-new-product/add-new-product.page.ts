import { Component, OnInit } from '@angular/core';

import { NativeStorage } from '@ionic-native/native-storage/ngx';
import { NavController } from '@ionic/angular';

let that;

@Component({
  selector: 'app-add-new-product',
  templateUrl: './add-new-product.page.html',
  styleUrls: ['./add-new-product.page.scss'],
})
export class AddNewProductPage implements OnInit {

  public menuClass = [];
  className: string;

  constructor(private navStorage: NativeStorage,public navCtrl: NavController) {
    that = this;


    //alert('1 .' + this.menuClass);

    this.navStorage.getItem('menus')
      .then(
      data => this.menuClass = data.menuClass,//console.log(data),
      error => console.error(error)
      );
  }

  ngOnInit() {
    //this.navCtrl.navigateBack()
  }

  saveClass() {

    //alert('2 .' + this.menuClass);

    this.menuClass.push(this.className);
    //alert('3 .' + this.menuClass);

    this.navStorage.setItem('menus', {
      menuClass: this.menuClass
      /*,menuList: [
        ['AAA', 'a11111111', 'a2222222222', 'a3333333333', 'a3333333333', 'a3333333333', 'a3333333333'],
        ['BBB', 'b11111111', 'b2222222222', 'b3333333333', 'b3333333333', 'b3333333333', 'b3333333333'],
        ['CCC', 'c11111111', 'c2222222222', 'c3333333333', 'c3333333333', 'c3333333333', 'c3333333333']
      ]*/
    }).then(
      () => console.log('Stored New menus'),
      error => console.error('Error storing item', error)
      );
    console.log('saveClass and goToOrder');

  }
}
