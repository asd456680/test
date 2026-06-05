import { environment } from '../../environments/environment';
import { Component, OnInit } from '@angular/core';
import { Platform } from '@ionic/angular';

import { NavController } from '@ionic/angular';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

import { AlertController } from '@ionic/angular';
import { ToastController } from '@ionic/angular';
import { LoadingController } from '@ionic/angular';

import { NativeStorage } from '@ionic-native/native-storage/ngx';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef } from '@angular/core'
import { InAppBrowser } from '@ionic-native/in-app-browser/ngx';
import { HTTP } from '@ionic-native/http/ngx';

@Component({
  selector: 'app-identity',
  templateUrl: './identity.page.html',
  styleUrls: ['./identity.page.scss'],
})
export class IdentityPage implements OnInit {

  constructor(public alertController: AlertController, public toastController: ToastController,
    public navCtrl: NavController, private router: Router, private route: ActivatedRoute,
    private httpClient: HttpClient, public loading: LoadingController, private http: HTTP,
    private navStorage: NativeStorage, private iab: InAppBrowser,
    private platform: Platform, private changeRef: ChangeDetectorRef) { }

  url = environment.apiUrl;
  userId;
  name;
  code;
  access_token;
  error1;
  error2;
  error;
  ngOnInit() {
  }

  ionViewWillEnter() {
    console.log('ionViewWillEnter');
    this.platform.ready().then(() => {
      this.route.queryParams.subscribe(params => {
        if (params) {
          console.log(params);
          this.code = params['code'];
          let code = params['code']; console.log(code);
          this.changeRef.detectChanges();
          // TODO: LINE Login 金鑰已暫時移除，待重新串接時改由後端代為換 token，前端不應持有 client_secret
          let details =
          {
            'grant_type': 'authorization_code',
            'code': code,
            'redirect_uri': 'http://www.freeshops.co/identity',
            'client_id': '',
            'client_secret': ''
          }
          var formBody = [];
          for (var property in details) {
            var encodedKey = encodeURIComponent(property);
            var encodedValue = encodeURIComponent(details[property]);
            formBody.push(encodedKey + "=" + encodedValue);
          }
          let body = formBody.join("&");
          this.fetchURL('post', 'https://api.line.me/oauth2/v2.1/token', body)
            .then(token => {//console.log(token);
              this.access_token = token['access_token'];
              this.httpClient.get('https://api.line.me/oauth2/v2.1/userinfo',
                {
                  headers: new HttpHeaders({ Authorization: 'Bearer ' + token['access_token'] })
                }).subscribe(profile => {
                  console.log(profile);
                  this.navStorage.getItem('custAddress').then(data => {
                    this.navStorage.setItem('custAddress',
                      {
                        custKey: profile['sub'],
                        name: profile['name'],
                        phone: data['phone'],
                        city: data['city'],
                        dist: data['dist'],
                        road: data['road'],
                        Rd: data['Rd'],
                        Ln: data['Ln'],
                        Aly: data['Aly'],
                        No: data['No'],
                        No2: data['No2'],
                        Floor: data['Floor'],
                        custRemark: data['custRemark']
                      }).then(res => {
                        this.navStorage.getItem('custAddress').then(data => { console.log(data) });
                        this.router.navigateByUrl('/checkOut');
                      })
                  });
                }, error => {
                  this.presentToast('授權失敗')
                  console.log(error); this.error2 = JSON.stringify(error);
                })
            }).catch(e => { console.log(e); this.error1 = JSON.stringify(e); });
        }
      });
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
  //====================================fetchURL====================================================
  fetchURL(method: string, path: string, body: Object) {
    var option = {
      headers: new HttpHeaders({
        'Content-Type': 'application/x-www-form-urlencoded'
        /*'Content-Type': 'application/json'*/
      })
    };
    var proxy = '';//'https://cors-anywhere.herokuapp.com/';
    if (method == 'get') {
      return new Promise<Object>((resolve, reject) => {
        this.httpClient.get(proxy + path)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
      });
    } else if (method == 'post') {
      return new Promise<Object>((resolve, reject) => {
        this.httpClient.post(proxy + path, body, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
      });
    } else if (method == 'patch') {
      return new Promise<Object>((resolve, reject) => {
        this.httpClient.patch(proxy + path, body, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
      });
    } else if (method == 'delete') {
      return new Promise<Object>((resolve, reject) => {
        this.httpClient.delete(proxy + path, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
      });
    } else { alert('method不屬於其中'); }
  }
}
