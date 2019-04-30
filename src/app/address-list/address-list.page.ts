import { Component, OnInit } from '@angular/core';
import { AlertController } from '@ionic/angular';
import { Observable } from 'rxjs/Observable';

import { NavController } from '@ionic/angular';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

import { AngularFireDatabase } from '@angular/fire/database';
import { AngularFireAuth } from 'angularfire2/auth';
import { PickerController } from '@ionic/angular';




@Component({
  selector: 'app-address-list',
  templateUrl: './address-list.page.html',
  styleUrls: ['./address-list.page.scss'],
})



export class AddressListPage implements OnInit {

  userId;
  storeId;
  cartDBAddress;
  custDetail: Observable<any[]>;
  custPhone: Observable<any[]>;

  searchPhone;

  custItems = [];
  showCustItem = [];


  constructor(public navCtrl: NavController, public alertController: AlertController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private route: ActivatedRoute, private router: Router,
    public pickerCtrl: PickerController) {

  }

  ngOnInit() {
    this.afAuth.authState.subscribe((data) => {
      if (!data) {
        this.router.navigateByUrl('/login');
        console.log('goToLogin');
      }
      var addressNumber = data['email'].indexOf('@');
      this.userId = data['email'].substring(0, addressNumber);
      console.log(this.userId);
      this.storeId = this.userId;
      this.cartDBAddress = this.userId + '/custDetail';
      this.custDetail = this.afDB.list(this.cartDBAddress).valueChanges();
    });
    this.showCustItem = this.custItems;
  }


  initItem() {
    this.custDetail.forEach(item => {
      if (item.length == 0) {
        this.router.navigateByUrl('/addCustAddress')
      }
      this.custItems = [];
      item.forEach(i => {
        this.custItems.push(i);
      });
    });
  }

  onInput(ev: any) {
    this.initItem();
    const val = ev.target.value;
    if (val && val.trim() != '') {
      this.custItems = this.custItems.filter((item) => {
        return (item['phone'].indexOf(val) > -1);
      })
    }
    this.ngOnInit();
  }

  chooseAddess(itemDetail) {
    this.afDB.list(this.userId + '/cart/' + this.storeId).set('custAddress', itemDetail);
    this.router.navigateByUrl('/cart/' + this.userId);
  }

  doRefresh(event) {
    console.log('Begin async operation');
    setTimeout(() => {
      console.log('Async operation has ended');
      event.target.complete();
    }, 2000);
  }
}
