import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { NavController } from '@ionic/angular';

import { AngularFireDatabase } from '@angular/fire/database';
import { AngularFireAuth } from 'angularfire2/auth';

import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

import { AlertController } from '@ionic/angular';
import { ToastController } from '@ionic/angular';
import { ActionSheetController } from '@ionic/angular';
import { PickerController } from '@ionic/angular';

import * as moment from 'moment';

@Component({
  selector: 'app-address-list',
  templateUrl: './address-list.page.html',
  styleUrls: ['./address-list.page.scss'],
})

export class AddressListPage implements OnInit {

  constructor(public navCtrl: NavController,
    public toastController: ToastController, public alertController: AlertController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private route: ActivatedRoute, private router: Router,
    public actionSheetController: ActionSheetController, private picker: PickerController
  ) { }

  objectValues = Object.values;
  objectKeys = Object.keys;

  orderBy(key: string, prop) {
    var item = Object.values(prop).sort(function (one, two) {
      return one[key] > two[key] ? 1 : -1;
    });
    return item;
  }

  orderByTime(prop: string) {
    var spec = Object.values(prop).sort(function (one, two) {
      return one['createTime'] - two['createTime'];
    });
    return spec;
  }
  userId;
  storeId;

  custDetail;
  searchPhone;
  pageName;

  //==========================

  showDate = '立即出餐';
  mealStyle;

  //============table==============

  tableCard = false;
  table = "選擇桌號或排位";
  chooseItem;
  tableClassList;
  nameList;
  tableUpdate = false;

  ionViewWillEnter() {
    this.getCustList();
    console.log('ionViewWillEnter');
  }

  ionViewDidEnter() { console.log('ionViewDidEnter'); }

  ngOnInit() {
    this.afAuth.authState.subscribe((data) => {
      if (!data) { this.router.navigateByUrl('/login'); console.log('goToLogin'); }
      var addressNumber = data['email'].indexOf('@');
      this.userId = data['email'].substring(0, addressNumber);
      console.log(this.userId);
      this.storeId = this.userId;
      this.getCustList();
      this.getCart();
    });
    //this.showCustItem = this.custItems;
  }
  getCart() {
    var item;
    this.afDB.database.ref(this.userId + '/cart/' + this.storeId).once('value', function (snapshot) {
      item = snapshot.val(); /*console.log(item);*/
    }).then(e => {
      if (item) {
        this.mealStyle = item['other']['mealStyle'];
      } else {
        // this.presentToast('尚未新增客戶', 'middle');
      }
    });
  }

  getCustList() {
    var item;
    var cust = this.afDB.database.ref(this.userId + '/custDetail');
    cust.once('value', function (snapshot) { item = snapshot.val(); /*console.log(item);*/ }).then(e => {
      if (item) {
        this.custDetail = item;
      } else {
        // this.presentToast('尚未新增客戶', 'middle');
      }
    });
  }

  searchInput(e) {
    var custDetail;
    var cust = this.afDB.database.ref(this.userId + '/custDetail');
    cust.once('value', function (snapshot) {
      custDetail = snapshot.val();
    }).then(v => {
      const value = e.target.value;
      if (value && value.trim() != '') {
        this.custDetail = Object.values(custDetail).filter((item) => {
          return (item['phone'].indexOf(value) > -1);
        });
      }
    });
  }
  searchBlur(e) {
    this.searchPhone = '';
    this.getCustList();
  }
  chooseAddess(itemDetail) {
    if (itemDetail) {
      this.afDB.list(this.userId + '/cart/' + this.storeId).set('address', itemDetail);
    } else {
      this.afDB.list(this.userId + '/cart/' + this.storeId + '/address').remove();
    }
    this.goBack();
  }
  editCust(itemDetail) {
    console.log(itemDetail);
    this.router.navigateByUrl('/addCustAddress/' + itemDetail);
  }
  goBack() {
    var upperLayer;
    this.afDB.database.ref(this.userId + '/upperLayer').once('value', function (snapshot) {
      upperLayer = snapshot.val(); console.log(upperLayer);
    }).then(e => {
      if (upperLayer) {
        if (upperLayer == 'menuPage') {
          this.router.navigateByUrl('/tabs/(menu:menu)');
        } else if (upperLayer == 'storePage') {
          this.router.navigateByUrl('/tabs/(store:store)');
        } else if (upperLayer == 'checkOutPage') {
          this.router.navigateByUrl('/checkOut');
        } else {
          this.router.navigateByUrl('/tabs/(menu:menu)');
        }
      } else { }
    });
  }

  goToAddCustAddess() {
    this.router.navigateByUrl('/addCustAddress');

  }

  doRefresh(event) {
    this.getCustList();
    this.searchPhone = '';
    setTimeout(() => {
      this.presentToast('更新完成');
      event.target.complete();
    }, 2000);
  }
  async presentToast(message) {
    const toast = await this.toastController.create({
      position: 'middle',
      message: message,
      duration: 1500,
      cssClass: 'toastBlack'
    });
    toast.present();
  }

  //============================table===============================

  presentTable() {
    if (this.tableCard) {
      this.tableCard = false;
      console.log('關掉card');
    } else {
      if (!this.chooseItem) { this.chooseItem = '排位'; }
      this.tableCard = true;
      this.getTable();
      console.log('打開card');
    }
  }

  getTable() {
    var item;
    var table = this.afDB.database.ref(this.userId + '/setting/table');
    table.once('value', function (snapshot) {
      item = snapshot.val();// console.log('/setting/table', item);
    }).then(e => {
      if (item) {
        this.tableClassList = item['tableClass']; //console.log('tableClass', item['tableClass']);
        this.nameList = Object.keys(item['tableClass']); //console.log('nameList', this.nameList);
      } else {
        this.tableClassList = false;
        this.nameList = [];
      }
    });
  }

  chooseTable(item) {
    this.chooseItem = item;
    console.log(item);
  }
  selectTable() {
    this.table = this.chooseItem;
    var DBcart_store = this.userId + '/cart/' + this.storeId + '/other';
    this.afDB.list(DBcart_store).set('table', this.table);
    this.presentTable();
  }

  async deleteTable(oldTableClass) {
    console.log(oldTableClass);
    const alert = await this.alertController.create({
      header: '確定刪除「' + oldTableClass + '」區域？',
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '確定', handler: data => {
            this.afDB.list(this.userId + '/setting/table/tableClass/' + oldTableClass).remove();
            this.afDB.list(this.userId + '/setting/table/tableItem/' + oldTableClass).remove();
            this.tableUpdate = true;
            this.ngOnInit();
            console.log('deleteTable', this.tableUpdate);
          }
        }
      ]
    });
    await alert.present();
  }
  async addTable() {
    const alert = await this.alertController.create({
      header: '桌號名稱',
      message: '輸入起始編號 及 結束編號',
      inputs: [{ name: 'tableClass', type: 'text', placeholder: '座位區命名' }, { name: 'startNumber', type: 'tel', placeholder: '起始編號' }, { name: 'endNumber', type: 'tel', placeholder: '結束編號' }],
      //inputs: [{ name: 'tableClass', type: 'text', placeholder: '座位區命名', value: 'a' }, { name: 'startNumber', type: 'tel', placeholder: '起始編號', value: '1' }, { name: 'endNumber', type: 'tel', placeholder: '結束編號', value: '3' }],
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '確定', handler: data => {
            this.getTable();
            if (!data.tableClass || !data.endNumber || !data.startNumber) {
              if (!data.tableClass) { this.presentToast('區域未命名'); }
              if (!data.startNumber) { this.presentToast('未輸入起始值'); }
              if (!data.endNumber) { this.presentToast('未輸入結束值'); }
              this.afDB.list('').set(data.tableClass, undefined);
            } else {
              var validaTable = this.nameList.some(item => { return item == data.tableClass; });
              console.log('validaTable', validaTable, 'nameList', this.nameList);
              if (validaTable) {
                this.presentToast('區域名稱已存在');
                this.afDB.list('').set(data.tableClass, undefined);
              } else {
                var startNumber = parseInt(data.startNumber);
                var endNumber = parseInt(data.endNumber);
                if (startNumber > endNumber) {
                  var tmp = startNumber; startNumber = endNumber; endNumber = tmp;
                } else {
                  var tableList = {};
                  var createTime = moment().format('YYYYMMDDHHmmss');
                  for (var i = startNumber; i <= endNumber; i++) {
                    var time = parseInt(createTime) + i;
                    var tableNumber = data.tableClass + i; console.log(tableNumber);
                    tableList[tableNumber] = {
                      'tableClass': data.tableClass,
                      'table': tableNumber,
                      'createTime': time
                    };
                  }
                  this.afDB.list(this.userId + '/setting/table/tableClass').update(data.tableClass, {
                    'tableList': tableList,
                    'className': data.tableClass,
                    'createTime': parseInt(createTime)
                  });
                  this.tableUpdate = true;
                  this.ngOnInit(); console.log('addTable');
                }
              }
            }
          }
        }
      ]
    });
    await alert.present();
  }
  //================================================================



  //================================================================
  async datetimePicker() {
    var now = moment();//.add(9, 'months');
    var nowMon = now.format('MM');
    var nextMon = now.add(1, 'months').format('MM');
    var mon = [];
    mon[0] = { text: parseInt(nowMon) + '月', value: nowMon };
    mon[1] = { text: parseInt(nextMon) + '月', value: nextMon };
    //console.log(mon);
    var day = [];
    for (var i = 0; i < 31; i++) {
      if (i < 9) { var d = '0' + (i + 1).toString(); } else { var d = (i + 1).toString(); }
      day[i] = { text: parseInt(d) + '日', value: d };//console.log(day[i]);
    } //console.log(day);
    var hour = [];
    var startTime = 8; var endTime = 23;
    for (var i = 0; i < (endTime - startTime + 1); i++) {
      if ((i + startTime) < 10) { var h = '0' + (i + startTime).toString(); } else { var h = (i + startTime).toString(); }
      hour[i] = { text: h, value: h };
    } //console.log(hour);
    var min = [];
    min = [{ text: '00', value: '00' }, { text: '15', value: 15 }, { text: '30', value: 30 }, { text: '45', value: 45 }];
    const picker = await this.picker.create({
      columns: [
        { name: 'space', options: [{ text: '', value: '' }] }, { name: 'mons', options: mon }, { name: 'days', options: day }, { name: 'hours', options: hour },
        { name: 'space', options: [{ text: ':', value: '' }] }, { name: 'mins', options: min }, { name: 'space', options: [{ text: '', value: '' }] }
      ], buttons: [{
        text: '取消', handler: () => {
          this.showDate = '立即出餐';
          var nowDate = moment().format('YYYY-MM-DDTHH:mm:ss');
          var dateTime = this.dateFormat(nowDate);
          this.setDateTime(dateTime);
        }
      }, {
        text: '確定', handler: data => {
          var nowDate = moment().format('YYYY-MM-DDTHH:mm:ss');// console.log(parseInt(nowDate.substring(0, 4) + data.mons.value + data.days.value + data.hours.value + data.mins.value));
          var dateTime = this.dateFormat(nowDate);
          if (parseInt(nowDate.substring(0, 4) + data.mons.value + data.days.value + data.hours.value + data.mins.value) < parseInt(dateTime['nowTime'])) {
            this.presentToast('時間已過，更改為「立即出餐」');
            this.showDate = '立即出餐';
            this.setDateTime(dateTime);
          } else {
            this.showDate = data.mons.value + '月' + data.days.value + '日 , ' + data.hours.value + ':' + data.mins.value;
            var dateTime = {};
            dateTime['year'] = nowDate.substring(0, 4);
            dateTime['mon'] = data.mons.value;
            dateTime['date'] = data.days.value;
            dateTime['time'] = data.hours.value + ':' + data.mins.value;
            this.setDateTime(dateTime);
            console.log('預訂取餐');
            this.presentToast('預訂取餐');
          }
          this.ngOnInit();
        }
      }]
    });
    await picker.present();
  }

  updateDatetime() {
    var day = moment().format('YYYY/MM/DD');
    var time = moment().format('HH:mm');
    var cart = this.afDB.database.ref(this.userId + '/cart/' + this.storeId);
    cart.once('value', function (snapshot) {
      var item = snapshot.val(); console.log('updateDatetime', item);
      if (item) {
        if (item['date']) {
          day = item['date']
          time = item['time'];
        }
      }
    }).then(e => {
      var year = day.substring(0, 4);
      var mon = day.substring(5, 7);
      var date = day.substring(8);
      var hour = time.substring(0, 2);
      var mins = time.substring(3);//console.log(year, mon, date, hour, mins);
      var nowDate = moment().format('YYYY-MM-DDTHH:mm:ss');
      var dateTime = this.dateFormat(nowDate);
      //console.log(parseInt(year + mon + date + hour + mins), parseInt(dateTime['nowTime']));
      //console.log(this.showDate);
      if (parseInt(year + mon + date + hour + mins) <= parseInt(dateTime['nowTime'])) {
        if (this.showDate != '立即出餐') {
          this.presentToast('updateDatetime,時間已過，更改為「立即出餐」');
        }
        this.showDate = '立即出餐';
        this.setDateTime(dateTime);
      } else {
        this.showDate = mon + '月' + date + '日 ,' + hour + ':' + mins;
        console.log('updateDatetime,預訂取餐');
      }
    });
  }

  dateFormat(nowDate) {
    //console.log(nowDate);
    var t = nowDate.indexOf('T');
    var dateTime = {};
    dateTime['year'] = nowDate.substring(0, 4);
    dateTime['mon'] = nowDate.substring(5, 7);
    dateTime['date'] = nowDate.substring(8, t);
    dateTime['time'] = nowDate.substring(t + 1, t + 6);
    dateTime['hour'] = nowDate.substring(t + 1, t + 3);
    dateTime['mins'] = nowDate.substring(t + 4, t + 6);
    dateTime['nowTime'] = parseInt(dateTime['year'] + dateTime['mon'] + dateTime['date'] + dateTime['hour'] + dateTime['mins']);
    //console.log(dateTime);
    return dateTime;
  }

  setDateTime(dateTime) {
    var year = dateTime['year'];
    var mon = dateTime['mon'];
    var date = dateTime['date'];
    var time = dateTime['time'];
    var DBcart_store = this.userId + '/cart/' + this.storeId;
    this.afDB.list(DBcart_store + '/other').set('date', year + '/' + mon + '/' + date);
    this.afDB.list(DBcart_store).set('date', year + '-' + mon + '-' + date);
    this.afDB.list(DBcart_store).set('time', time);
  }

}
