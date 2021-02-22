import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { NavController } from '@ionic/angular';

import { AngularFireAuth } from 'angularfire2/auth';
import { AngularFireDatabase } from '@angular/fire/database';

import { ToastController } from '@ionic/angular';
import { AlertController } from '@ionic/angular';

import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

import { ActionSheetController } from '@ionic/angular';

import * as moment from 'moment';



@Component({
  selector: 'app-order-list',
  templateUrl: './order-list.page.html',
  styleUrls: ['./order-list.page.scss'],
})
export class OrderListPage implements OnInit {
  objectValues = Object.values;
  objectKeys = Object.keys;

  orderBy(prop) {
    var item = Object.values(prop).sort(function (one, two) {
      /*if (one['time'] == two['time']) {
        return one['other']['numberPlate'] > two['other']['numberPlate'] ? 1 : -1;
      }*/
      return one['time'] > two['time'] ? 1 : -1;
    });
    return item;
  }
  orderByDay(prop) {
    //console.log(prop);
    var item = Object.values(prop).sort(function (one, two) {
      //console.log(Boolean(Object.keys(one)< Object.keys(two)));
      return Object.keys(one) > Object.keys(two) ? 1 : -1;
    });
    return item;
  }

  orderByTime(prop: string) {
    var spec = Object.values(prop).sort(function (one, two) {
      return one['createTime'] - two['createTime'];
    });
    return spec;
  }

  dateToMonDate(prop) {
    //format('YYYY-MM-DDTHH:mm:ss');
    var year = prop.substring(0, 4);
    var mon = prop.substring(5, 7);
    var day = prop.substring(8);
    //    console.log(year, mon, date);
    var date = {};
    date['year'] = year;
    date['mon'] = mon;
    date['day'] = day;
    //  console.log(format['year'], format['mon'], format['date']);
    return date;
  }

  userId: string;
  storeId;
  orderList: Observable<any[]>;
  status = '新訂單';

  today = moment().format('YYYY-MM-DD');
  order_Success;

  constructor(public navCtrl: NavController,
    public toastController: ToastController, public alertController: AlertController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private route: ActivatedRoute, private router: Router,
    public actionSheetController: ActionSheetController
  ) { }
  ngOnInit() {
    this.afAuth.authState.subscribe((data) => {
      if (!data) { this.router.navigateByUrl('/login'); console.log('goToLogin'); } else {
        var addressNumber = data['email'].indexOf('@');
        this.userId = data['email'].substring(0, addressNumber);
        this.storeId = this.userId;
        var DBorderList = this.userId + '/orderList';
        this.orderList = this.afDB.list(DBorderList).valueChanges();
      }
    });
    console.log('ngOnInit');
  }

  ionViewWillEnter() { console.log('ionViewWillEnter'); }
  ionViewDidEnter() { console.log('ionViewDidEnter'); }

  ionViewWillLeave() { console.log('ionViewWillLeave'); }
  ionViewDidLeave() { console.log('ionViewDidLeave'); }
  ngOnDestroy() { console.log('ngOnDestroy'); }

  async checkHistoryOrder() {
    if (this.status == '已取消') {
      var msg = '刪除「已取消」的超時訂單？';
    } else if (this.status == '新訂單') {
      var msg = '刪除「新訂單」的超時訂單？';
    } else { }
    const alert = await this.alertController.create({
      header: msg,//message: msg, subHeader: msg,
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('取消'); }
        }, {
          text: '確定', handler: data => {
            var orderList;
            this.afDB.database.ref(this.userId + '/orderList').once('value', function (snapshot) {
              orderList = snapshot.val(); //console.log('orderList', orderList);
            }).then(e => {
              if (orderList) {
                var today = moment().format('YYYY-MM-DD');
                Object.values(orderList).forEach(mon => {
                  Object.values(mon).forEach(day => {
                    Object.values(day).forEach(date__ => {
                      if (Object.keys(date__).toString() < today) {
                        Object.values(date__).forEach(key => {
                          if (key[this.status]) {
                            Object.values(key[this.status]).forEach(id => {
                              var DBorderDay = this.userId + '/orderList/' + id['date'] + '/' + id['date_'];
                              if (this.status == '已取消') {
                                this.afDB.list(DBorderDay + '/已取消').remove().then(e => {
                                });
                              } else {
                                id['other']['status'] = '已取消';
                                this.afDB.list(DBorderDay + '/新訂單/' + id['key']).remove().then(e => {
                                  this.afDB.list(DBorderDay + '/已取消').set(id['key'], id).then(e => {
                                  });
                                });
                              }
                            });
                          }
                        })
                      }
                    });
                  });
                });
                this.ngOnInit();
              } else { }
            });
          }
        }
      ]
    });
    await alert.present();
  }
  async changeStatusTo(id, newStatus) {
    var message = '';
    if (newStatus == '已取消') { var headerMsg = '取消訂單？'; }
    else if (newStatus == '準備中') {
      var headerMsg = '開始準備？';
      message = '你已詳細閱讀 使用條款，客戶可能棄單的風險';
    }
    else if (newStatus == '已完成') { var headerMsg = '全部完成？'; }
    else { var headerMsg = '例外狀況！！！！！！請截圖'; }

    const alert = await this.alertController.create({
      header: headerMsg,
      message: message,
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('取消'); }
        }, {
          text: '確定', handler: data => {
            console.log(id, newStatus);
            var oldStatus = id['other']['status'];
            id['other']['status'] = newStatus;
            var DBorderDay = this.userId + '/orderList/' + id['date'] + '/' + id['date_'];
            this.afDB.list(DBorderDay + '/' + oldStatus + '/' + id['key']).remove().then(e => {
              this.afDB.list(DBorderDay + '/' + newStatus).set(id['key'], id);
            });
            if (id['identity'] != this.storeId) {
              this.afDB.list(id['identity'] + '/orderList/' + id['key'] + '/other').set('status', newStatus);
              console.log(id['identity'] + '/orderList/' + id['key'] + '/other');
            }
          }
        }
      ]
    });
    await alert.present();
  }

  changeReserve(id) {
    var DBorderDay = this.userId + '/orderList/' + id['date'] + '/' + id['date_'];
    this.afDB.list(DBorderDay + '/新訂單/' + id['key'] + '/other').set('reserve', '已預約');
  }

  showStatus(status) {
    //console.log(status);
    this.status = status;
    if (this.openDetail) { this.openDetail = false; }
    if (status == '已完成') {
      var today__ = moment().format('YYYY/MM/DD');
      var order_Success;
      this.afDB.database.ref(this.userId + '/orderList/' + today__ + '/' + this.today + '/已完成').once('value', function (snapshot) {
        order_Success = snapshot.val(); console.log('order_Success', order_Success);
      }).then(e => {
        this.order_Success = order_Success;
      });
    }
    this.ngOnInit();
  }
  openDetail;
  openItemDetail(id) {//console.log(id);
    if (this.openDetail) {
      if (this.openDetail == id['key']) {
        this.openDetail = false;
      } else {
        this.openDetail = id['key'];
      }
    } else {
      this.openDetail = id['key'];
    }//console.log('openDetail', this.openDetail);
  }
  checkPageStatus(id) {
    if (this.status == '新訂單') {
      this.openItemDetail(id);
    } else if (this.status == '準備中') {
    } else if (this.status == '已完成') {
      this.goToDetail(id);
    } else if (this.status == '已取消') {
      this.goToDetail(id);
    } else { }
  }

  tableCard;
  chooseItem;
  tableClassList;
  nameList;
  table;
  tableUpdate;
  //=-------------------tableCard--------------------=
  presentTable(id) {
    if (id) {
      if (this.tableCard) {
        this.tableCard = false;
        console.log('關掉card');
      } else {
        if (!this.chooseItem) { this.chooseItem = '排位取號'; }
        this.table = id;
        this.tableCard = true;
        this.getTable();
        console.log('打開card');
      }
    } else {
      this.tableCard = false;
      console.log('關掉card');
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
    var id = this.table;
    this.afDB.list(this.userId + '/orderList/' + id['date'] + '/' + id['date_'] + '/新訂單/' + id['key'] + '/other').set('table', this.chooseItem);
    this.presentTable(false);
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
  //=---------------------------------------=
  /*
  async statusToComplete(id, nowStatus) {
    const alert = await this.alertController.create({
      header: '全部完成？',
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('取消'); }
        }, {
          text: '確定', handler: data => {
            console.log(id, nowStatus);
            var format = this.dateFormat(id['date']);
            var DBorderDay = this.userId + '/orderList/' + format['year'] + '/' + format['mon'] + '/' + format['day'];
            if (id['other']['mealStyle'] == '外送' && nowStatus == '準備中') {
              this.afDB.list(DBorderDay + '/' + id['key'] + '/other').set('status', 'transit');
            } else {
              this.afDB.list(DBorderDay + '/' + id['key'] + '/other').set('status', '已完成');
            }
          }
        }
      ]
    });
    await alert.present();
  }*/

  dateFormat(orderDate) {
    //format('YYYY-MM-DDTHH:mm:ss');
    var year = orderDate.substring(0, 4);
    var mon = orderDate.substring(5, 7);
    var day = orderDate.substring(8);
    //    console.log(year, mon, date);
    var date = {};
    date['year'] = year;
    date['mon'] = mon;
    date['day'] = day;
    //  console.log(format['year'], format['mon'], format['date']);
    return date;
  }
  goToDetail(id) {
    console.log(id);
    var key = id.key;
    //var DB = this.userId + '/orderList/' + id.other.date + '/' + key + '/other';
    //this.afDB.list(DB).set('page', 'orderList');
    var format = this.dateFormat(id.other.date);
    this.router.navigateByUrl('/orderDetail/' + format['year'] + format['mon'] + format['day'] + '/' + key);
  }
  goToScheduleOrder() {
    console.log('scheduleOrder');
    this.router.navigateByUrl('/scheduleOrder');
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
}

