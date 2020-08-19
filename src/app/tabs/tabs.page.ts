import { Component, ViewChild, AfterViewInit, ElementRef } from '@angular/core';

import { Tabs, Tab } from '@ionic/angular';

import { Observable } from 'rxjs/Observable';
import * as moment from 'moment';


//=================================================

import { AngularFireAuth } from 'angularfire2/auth';
import { AngularFireDatabase } from '@angular/fire/database';

import { ToastController } from '@ionic/angular';
import { AlertController } from '@ionic/angular';

import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';



@Component({
  selector: 'app-tabs',
  templateUrl: 'tabs.page.html',
  styleUrls: ['tabs.page.scss']
})



export class TabsPage implements AfterViewInit {

  constructor(public toastController: ToastController, public alertController: AlertController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private route: ActivatedRoute, private router: Router,
  ) { }

  userId;
  storeId;
orderList;

  @ViewChild(Tabs) tabs: Tabs;
  @ViewChild('orderList') orderListTab: ElementRef;

  ngAfterViewInit() {
    console.log('ngAfterViewInit');
    this.afAuth.authState.subscribe((data) => {
      if (!data) { this.router.navigateByUrl('/login'); console.log('goToLogin'); } else {
        var addressNumber = data['email'].indexOf('@');
        this.userId = data['email'].substring(0, addressNumber);
        this.storeId = this.userId;
        this.checkOrder();
      }
    });
  }

  checkOrder() {
    var that = this;
    this.afDB.database.ref(this.userId + '/orderList').on('value', function (snapshot) {
      var orderList = snapshot.val(); console.log('checkOrder', snapshot);
      that.orderListTab['badge'] = "N";
    });
  }

  selectTabPage(tab: Tab, tabs: Tabs) {
    //  console.log('set', tab.label);
    console.log('selectTabPage', tab.label, tab);
    if (tab['label'] == '訂單') {
      tab['badge'] = null;
    } else { }
  }

}

 /* console.log('checkOrder');
 this.afDB.database.ref(this.userId + '/orderList').once('value', function (snapshot) {
   orderList = snapshot.val(); console.log('checkOrder', snapshot);
 }).then(e => {
   if (orderList) {
     if (!this.oldList) {
       this.oldList = orderList;
       this.orderListTab['badge'] = "N";
       console.log('!this.oldList', Boolean(this.oldList == orderList));
     } else {
       if (JSON.stringify(this.oldList) == JSON.stringify(orderList)) {
         console.log('this.oldList==orderList');
         //this.orderListTab['badge'] = null;
       } else {
         console.log('this.oldList!=orderList');
         this.orderListTab['badge'] = "N";
         this.oldList = orderList;
       }
     }
   } else { }
 });*/
/* this.tabs.ionChange.subscribe(ev => {
   this.tabs.getSelected().then(tab => {
     if (tab['label'] == '訂單') {
       tab['badge'] = null;
     } else { }
   });
 });*/
/*
this.tabs.getSelected().then(tab => {
  this.selectedTabName = tab.label;
  tab.setAttribute('badge', this.badgeNumber);
  //tab.badgeColor="red";
  console.log('set', tab.label);
});*/
/*
  tabs.getSelected().then(tab => {
    if (tab.label == '訂單') {
      tab.setAttribute('badge', null);
      console.log('remove', tab);
    }
  });*/