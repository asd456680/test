import { Injectable } from '@angular/core';
import { NativeStorage } from '@ionic-native/native-storage/ngx';
import { HTTP } from '@ionic-native/http/ngx';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';


@Injectable({
  providedIn: 'root'
})
export class CheckService {

  constructor(private http: HTTP, private httpClient: HttpClient, private navStorage: NativeStorage) { }

  url = 'http://www.freeshops.co:3000';

  checkLogin() {
    return new Promise<string>((resolve, reject) => {
      this.navStorage.getItem('nowUser')
        .then(nowUser => {
          //alert(JSON.stringify(nowUser));
          //this.nowUser = nowUser;
          if (nowUser['nowUser']) {
            /* var path = this.url + '/checkId/logins/' + nowUser['nowUser'];
                this.fetchURL('get', path, {}).then(data => {
                  if (data[0]['count(*)'] == 1) { //alert('已註冊' + nowUser['nowUser'] + data[0]['count(*)']);*/
            this.fetchURL('get', this.url + '/checkId/' + nowUser['nowUser'], {}).then(owerId => {//alert('已註冊' + nowUser['nowUser'] + JSON.stringify(owerId));
              if (owerId[0]['identity'] == 'store') {
                //this.navStorage.remove('nowUser');
                reject(userIDRandom());
                alert('已切換至顧客模式');
              } else {
                resolve(nowUser['nowUser']);
              }
            }).catch(e => {//alert('請重新整理');alert('未註冊' + data[0]['count(*)']);//alert('false data[count0]');
              reject(userIDRandom());
            });
            /*      } else {//alert('未註冊' + data[0]['count(*)']);//alert('false data[count0]');
                    this.status = 'logout';
                    reject(userIDRandom());
                  }
                }).catch(e => {//alert('http checkId/logins _false');
                  this.status = 'logout';
                  reject(userIDRandom());
                });*/
          } else {//alert('false nowUser[nowUser]');
            reject(userIDRandom());
          }
        }, error => { //無資料//alert('checkLogin > nowUser> 無資料' + JSON.stringify(error));
          reject(userIDRandom());
        });
    });
    function userIDRandom() {
      var characters = "0123456789abcdefghijklmnopqrstuvwxyz"
      var passwordlength = 8
      var password = ""
      var n = 0
      var randomnumber = 0
      while (n < passwordlength) {
        n++
        randomnumber = Math.floor(characters.length * Math.random());
        password += characters.substring(randomnumber, randomnumber + 1)
      }//alert(password);
      return password;
    }
  }
  
  //====================================fetchURL====================================================
  fetchURL(method, path, body) {
    return new Promise<object>((resolve, reject) => {
      var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
      if (method == 'get') {
        this.http.get(path, {}, headers)
          .then(res => {
            resolve(res.data);
          }).catch(e => {
            this.http_client('get', path, body)
              .then(res => {
                resolve(res);
              }).catch(e => { alert('getURL' + path); reject(); console.log('httpClient_error', e); });
          });
      } else if (method == 'post') {
        this.http.post(path, body, headers)
          .then(res => {
            resolve(res.data);
          }).catch(e => {
            this.http_client('post', path, body)
              .then(res => {
                resolve(res);
              }).catch(e => { alert('postURL' + path); reject(); console.log('httpClient_error', e); });
          });
      } else if (method == 'patch') {
        this.http.patch(path, body, headers)
          .then(res => {
            resolve(res.data);
          }).catch(e => {
            this.http_client('patch', path, body)
              .then(res => {
                resolve(res);
              }).catch(e => { alert('patchURL' + path); reject(); console.log('httpClient_error', e); });
          });
      } else if (method == 'delete') {
        this.http.delete(path, {}, headers)
          .then(res => {
            resolve(res.data);
          }).catch(e => {
            this.http_client('delete', path, {})
              .then(res => {
                resolve(res);
              }).catch(e => { alert('deleteURL' + path); reject(); console.log('httpClient_error', e); });
          });
      } else { alert('method不屬於其中'); }
    });
  }
  //====================================http_client====================================================
  http_client(method: string, path: string, body: Object) {
    var option = { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) };
    var proxy = '';//'https://cors-anywhere.herokuapp.com/';
    if (method == 'get') {
      return new Promise<Object>((resolve, reject) => {
        try {
          this.httpClient.get(proxy + path)
            .map(res => {
              resolve(res);
            }).subscribe(res => { });
        } catch (error) { console.log('httpClient_error', error); reject(error); }
      });
    } else if (method == 'post') {
      return new Promise<Object>((resolve, reject) => {
        try {
          this.httpClient.post(proxy + path, body, option)
            .map(res => {
              resolve(res);
            }).subscribe(res => { });
        } catch (error) { console.log('httpClient_error', error); reject(error); }
      });
    } else if (method == 'patch') {
      return new Promise<Object>((resolve, reject) => {
        try {
          this.httpClient.patch(proxy + path, body, option)
            .map(res => {
              resolve(res);
            }).subscribe(res => { });
        } catch (error) { console.log('httpClient_error', error); reject(error); }
      });
    } else if (method == 'delete') {
      return new Promise<Object>((resolve, reject) => {
        try {
          this.httpClient.delete(proxy + path, option)
            .map(res => {
              resolve(res);
            }).subscribe(res => { });
        } catch (error) { console.log('httpClient_error', error); reject(error); }
      });
    } else {

    }
  }
}
