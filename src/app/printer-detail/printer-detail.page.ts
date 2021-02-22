import { Component, OnInit } from '@angular/core';

import { Observable } from 'rxjs/Observable';

import { AngularFireDatabase } from '@angular/fire/database';
import { AngularFireAuth } from 'angularfire2/auth';
import { AngularFireStorage } from '@angular/fire/storage';

import { NavController } from '@ionic/angular';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

import { AlertController } from '@ionic/angular';
import { ToastController } from '@ionic/angular';
import { LoadingController } from '@ionic/angular';
import { LocalNotifications } from '@ionic-native/local-notifications/ngx';

import { ActionSheetController } from '@ionic/angular';
import { PickerController } from '@ionic/angular';

import * as moment from 'moment';

import { ImagePicker } from '@ionic-native/image-picker/ngx';
import { Crop } from '@ionic-native/crop/ngx';
import { File } from '@ionic-native/file/ngx';


import { BLE } from '@ionic-native/ble/ngx';
import { HTTP } from '@ionic-native/http/ngx';


@Component({
  selector: 'app-printer-detail',
  templateUrl: './printer-detail.page.html',
  styleUrls: ['./printer-detail.page.scss'],
})
export class PrinterDetailPage implements OnInit {

  constructor(private localNotifications: LocalNotifications, public loadingController: LoadingController,
    public alertController: AlertController, public toastController: ToastController,
    public navCtrl: NavController, private router: Router, private route: ActivatedRoute,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth, private afStorage: AngularFireStorage,
    public actionSheetController: ActionSheetController, private picker: PickerController,
    private imagePicker: ImagePicker, private crop: Crop, private file: File,
    private ble: BLE, private http: HTTP
  ) { }


  objectValues = Object.values;
  objectKeys = Object.keys;

  toString(prop: string) { return JSON.stringify(prop); }

  userId;
  storeId;
  notification;

  ngOnInit() {
    //this.startScanBlueT();
  }



  bluetoothList = [];
  ionViewWillEnter() {
    this.afAuth.authState.subscribe((data) => {
      if (!data) { this.router.navigateByUrl('/login'); console.log('goToLogin'); } else {
        var addressNumber = data['email'].indexOf('@');
        this.userId = data['email'].substring(0, addressNumber);
        this.storeId = this.userId;

        //this.startScanBlueT();
        /*  
        var that = this;
        this.afDB.database.ref(this.userId + '/notification').on('value', function (snapshot) {
          var notification = snapshot.val(); console.log('notification', notification);
          that.notification = notification;
          that.showNotification();
        });
          */
      }
    });
  }


  setWifi() {
    /*
    this.http.get('http://10.10.100.254/wireless_cn.html', {}, {})
    .then(data => {
      console.log(data);
      console.log(data.status);
      console.log(data.data); // data received by server
      console.log(data.headers);
    })
    .catch(error => {
      console.log(error);
      console.log(error.status);
      console.log(error.error); // error message as string
      console.log(error.headers);
    });*/
    var HOST = "10.10.100.254";     //域名
    var PATH = "/wireless_cn.html";         //接口路径
    var METHOD = 'GET';
    var options = {
      hostname: HOST,
      port: 80,
      path: PATH,
      method: METHOD,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
        'Referer': 'http://10.10.100.254',
      }
    };
    var http = require('http');
    var req = http.request(options, function (res) {
      res.setEncoding('utf-8');
      res.on('data', function (response) { console.log(response); })
        .error(error => { console.log(error); });
    });
    req.on('error', function (e) { console.log(e); });
    req.end();
  }

  setWifi_2() {
    var post_data = {
      sta_setting_encry: 'AES',
      sta_setting_auth: 'WPA2PSK',
      sta_setting_ssid: '22343468',
      sta_setting_auth_sel: 'WPA2PSK',
      sta_setting_encry_sel: 'AES',
      sta_setting_type_sel: 'ASCII',
      sta_setting_wpakey: '22343468',
      wan_setting_dhcp: 'DHCP'
    };
    var HOST = "10.10.100.254";
    var PATH = "/do_cmd_cn.html";
    var METHOD = 'POST';
    var options = {
      hostname: HOST,
      port: 80,
      path: PATH,
      method: METHOD,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
        'Origin': 'http://10.10.100.254',
        'Referer': 'http://10.10.100.254/wireless_cn.html',
        'Authorization': 'Basic YWRtaW46YWRtaW4='
      }
    };
    var http = require('http');
    var req = http.request(options, function (res) {
      res.setEncoding('utf-8');
      res.on('data', function (response) { console.log(response); })
        .error(error => { console.log(error); });
    });
    req.on('error', function (e) { console.log(e); });
    var qs = require('querystring');
    var bodyData = qs.stringify(post_data);
    req.write(bodyData);
    req.end();
  }

  setWifi_3() {
    var HOST = "10.10.100.254";     //域名
    var PATH = "/select_cn.html";         //接口路径
    var METHOD = 'GET';
    var options = {
      hostname: HOST,
      port: 80,
      path: PATH,
      method: METHOD,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
        'Referer': 'http://10.10.100.254',
        'Authorization': 'Basic YWRtaW46YWRtaW4='
      }
    };
    var http = require('http');
    var req = http.request(options, function (res) {
      res.setEncoding('utf-8');
      res.on('data', function (response) { console.log(response); })
        .error(error => { console.log(error); });
    });
    req.on('error', function (e) { console.log(e); });
    req.end();
  }

  setWifi_4() {
    var post_data = {
      wifi_mode: 'STA'
    };
    var HOST = "10.10.100.254";
    var PATH = "/do_cmd_cn.html";
    var METHOD = 'POST';
    var options = {
      hostname: HOST,
      port: 80,
      path: PATH,
      method: METHOD,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
        'Origin': 'http://10.10.100.254',
        'Referer': 'http://10.10.100.254/select_cn.html',
        'Authorization': 'Basic YWRtaW46YWRtaW4='
      }
    };
    var http = require('http');
    var req = http.request(options, function (res) {
      res.setEncoding('utf-8');
      res.on('data', function (response) { console.log(response); })
        .error(error => { console.log(error); });
    });
    req.on('error', function (e) { console.log(e); });
    var qs = require('querystring');
    var bodyData = qs.stringify(post_data);
    req.write(bodyData);
    req.end();
  }

  setWifi_5() {
    var post_data = {
      HF_PROCESS_CMD: 'RESTART'
    };
    var HOST = "10.10.100.254";
    var PATH = "/success_cn.html";
    var METHOD = 'POST';
    var options = {
      hostname: HOST,
      port: 80,
      path: PATH,
      method: METHOD,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
        'Origin': 'http://10.10.100.254',
        'Referer': 'http://10.10.100.254/do_cmd_cn.html',
        'Authorization': 'Basic YWRtaW46YWRtaW4='
      }
    };
    var http = require('http');
    var req = http.request(options, function (res) {
      res.setEncoding('utf-8');
      res.on('data', function (response) { console.log(response); })
        .error(error => { console.log(error); });
    });
    req.on('error', function (e) { console.log(e); });
    var qs = require('querystring');
    var bodyData = qs.stringify(post_data);
    req.write(bodyData);
    req.end();

  }

  showStatus() {
    var HOST = "10.10.100.254";     //域名
    var PATH = "/status_cn.html";         //接口路径
    var METHOD = 'GET';
    var options = {
      hostname: HOST,
      port: 80,
      path: PATH,
      method: METHOD,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
        'Origin': 'http://10.10.100.254',
        'Referer': 'http://10.10.100.254',
        'Authorization': 'Basic YWRtaW46YWRtaW4='
      }
    };
    var http = require('http');
    var req = http.request(options, function (res) {
      res.setEncoding('utf-8');
      res.on('data', function (response) { console.log(response); })
        .error(error => { console.log(error); });
    });
    req.on('error', function (e) { console.log(e); });
    req.end();
  }



  connectBlueT(bt_id) {
    this.ble.connect(bt_id).subscribe(peripheralData => {
      alert(JSON.stringify(peripheralData));
    },
      peripheralData => {
        alert('disconnected');
      });
  }


  startScanBlueT() {
    this.ble.startScan([]).subscribe(device => {
      var alreadyHasItem = this.bluetoothList.some(item => {
        return item['name'] == device['name'];
      });
      if (!alreadyHasItem && device['name'] != '' && device['name']) {
        this.bluetoothList.push(device);
      } else { }
    });

    setTimeout(() => {
      this.ble.stopScan().then(() => { console.log('scan stopped'); });
    }, 5000);
  }



  printOrder() {
    console.log('printOrder');
    var http = require('http');
    var qs = require('querystring');
    var crypto = require('crypto');

    var USER = "asd456680@gmail.com";//必填，飞鹅云 www.feieyun.cn后台注册的账号名
    var UKEY = "qa5xND2j3afQJ45X";//必填，飞鹅云后台注册账号后生成的UKEY

    //以下URL参数不需要修改
    var HOST = "api.feieyun.cn";     //域名
    var PORT = "80";		         //端口
    var PATH = "/Api/Open/";         //接口路径

    var sn1 = '930553237';
    var key1 = 'hnjnsx9w';
    var remark1 = 'new';
    var carnum1 = '';

    var sn = sn1;//打印机编号（9位数字），必填，查看打印机底部标签

    var orderInfo = "<CB>001自取</CB><BR>";
    var STIME = Math.floor(new Date().getTime() / 1000);//请求时间,当前时间的秒数
    var post_data = {
      user: USER,//账号
      stime: STIME,//当前时间的秒数，请求时间
      sig: signature(STIME),//签名
      apiname: "Open_printMsg",//不需要修改
      sn: sn,//打印机编号
      content: orderInfo,//打印内容
      times: "1",//打印联数,默认为1
      debug: 1
    };

    var content = qs.stringify(post_data);
    var options = {
      hostname: HOST,
      port: 80,
      path: PATH,
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8'
      }
    };
    var req = http.request(options, function (res) {
      res.setEncoding('utf-8');
      res.on('data', function (response) {
        //response是返回的JSON字符串
        //服务器返回值，建议要当做日志记录起来
        alert(response);
      })
    });
    req.on('error', function (e) { alert(e); });
    req.write(content);
    req.end();

    function signature(STIME) {
      return crypto.createHash('sha1').update(USER + UKEY + STIME).digest('hex');//获取签名
    }
  }



  showNotification() {
    this.localNotifications.schedule({
      id: 1,
      text: '新訂單',
      sound: 'file://sound.mp3',
      data: { secret: 'key_data' }
    });
  }

  single_notification() {
    // Schedule a single notification
    this.localNotifications.schedule({
      id: 1,
      text: 'Single ILocalNotification',
      sound: 'file://sound.mp3',
      data: { secret: 'key_data' }
    });
  }

  multi_notification() {
    // Schedule multiple notifications
    this.localNotifications.schedule([{
      id: 1,
      text: 'Multi ILocalNotification 1',
      sound: 'file://sound.mp3',
      data: { secret: 'key_data' }
    }, {
      id: 2,
      title: 'Local ILocalNotification Example',
      text: 'Multi ILocalNotification 2',
      icon: 'http://example.com/icon.png'
    }]);
  }

  delayed_notification() {
    // Schedule delayed notification
    this.localNotifications.schedule({
      text: 'Delayed ILocalNotification',
      trigger: { at: new Date(new Date().getTime() + 3600) },
      led: 'FF0000',
      sound: null
    });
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



  goBack() {
    this.navCtrl.goBack();
    //  this.router.navigateByUrl('/tabs/(orderList:orderList)');
  }

}
