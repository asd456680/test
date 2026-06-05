import { environment } from '../environments/environment';
import { Injectable } from '@angular/core';
import { Data, Router } from '@angular/router';


import { HTTP } from '@ionic-native/http/ngx';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Push, PushObject, PushOptions } from '@ionic-native/push/ngx';

import { ToastController } from '@ionic/angular';

@Injectable({
  providedIn: 'root'
})
export class FetchService {

  constructor(private http: HTTP, private httpClient: HttpClient, public toastController: ToastController, private push: Push) { }

  url = (window.location.hostname === 'localhost') ? '/api' : environment.apiUrl;

  async presentToast(message: any) {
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
    let device = 'ios';
    var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
    var option = { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) };
    var proxy = '';//'https://cors-anywhere.herokuapp.com/';
    if (device == 'ios') {
      if (method == 'get') {
        return new Promise<Object>((resolve, reject) => {
          this.httpClient.get(proxy + path)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
            .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
          // this.http.get(path, {}, headers).then(res => { resolve(res.data); })
        });
      } else if (method == 'post') {
        return new Promise<Object>((resolve, reject) => {
          this.httpClient.post(proxy + path, body, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
            .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
          // this.http.post(path, body, headers).then(res => { resolve(res.data); })
        });
      } else if (method == 'patch') {
        return new Promise<Object>((resolve, reject) => {
          this.httpClient.patch(proxy + path, body, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
            .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
          // this.http.patch(path, body, headers).then(res => { resolve(res.data); })
        });
      } else if (method == 'delete') {
        return new Promise<Object>((resolve, reject) => {
          this.httpClient.delete(proxy + path, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
            .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
          // this.http.delete(path, {}, headers).then(res => { resolve(res.data); })
        });
      } else { alert('method不屬於其中'); }
    } else {
      if (method == 'get') {
        return new Promise<Object>((resolve, reject) => {
          this.http.get(path, {}, headers).then(res => { resolve(res.data); }).catch(e=>{reject();});
        });
      } else if (method == 'post') {
        return new Promise<Object>((resolve, reject) => {
          // this.httpClient.post(proxy + path, body, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          //   .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
          this.http.post(path, body, headers).then(res => { resolve(res.data); }).catch(e=>{reject();});
        });
      } else if (method == 'patch') {
        return new Promise<Object>((resolve, reject) => {
          // this.httpClient.patch(proxy + path, body, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          //   .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
          this.http.patch(path, body, headers).then(res => { resolve(res.data); }).catch(e=>{reject();});
        });
      } else if (method == 'delete') {
        return new Promise<Object>((resolve, reject) => {
          // this.httpClient.delete(proxy + path, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          //   .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
          this.http.delete(path, {}, headers).then(res => { resolve(res.data); }).catch(e=>{reject();});
        });
      } else { alert('method不屬於其中'); }
    }
  }


}

/*
  getNewOrder(storeId): Observable<any[]> {
    return this.httpClient.get<any[]>(this.url + '/orderList/new/' + storeId + '/new')
    .pipe(
      catchError(this.handleError('getHeroes', []))
    );
  }
  private handleError<T> (operation = 'operation', result?: T) {
    return (error: any): Observable<T> => {
      return of(result as T);
    };
  }





  searchHeroes(term: string): Observable<any[]> {
    if (!term.trim()) {
      // 假如沒有傳值則回傳空資料
      return of([]);
    }
    return this.http.get<any[]>(`api/heroes/?name=${term}`).pipe(
      tap(_ => this.log(`found heroes matching "${term}"`)),
      catchError(this.handleError<any[]>('searchHeroes', []))
    );
  }
  const httpOptions = {
    headers: new HttpHeaders({ 'Content-Type': 'application/json' })
  };

addHero (hero: Hero): Observable<Hero> {
  return this.http.post<Hero>(this.heroesUrl, hero, httpOptions).pipe(
    catchError(this.handleError<Hero>('addHero'))
  );
}
add(name: string): void {
  name = name.trim();
  if (!name) { return; } //假如輸入的名稱為空白則不處理
  this.heroService.addHero({ name } as Hero) //{ name } as Hero > 代表創建一個Hero，並且其name的值為輸入值，id為空白
    .subscribe(hero => {
      this.heroes.push(hero); // 將所回傳的物件塞回入列表內
    });
}
  updateHero (hero: Hero): Observable<any> {
    // 該HttpClient.put()方法有三個參數：網址、要更新的數據、選項
    return this.http.put(this.heroesUrl, hero, httpOptions).pipe(
      tap(_ => this.log(`updated hero id=${hero.id}`)),
      catchError(this.handleError<any>('updateHero'))
    );
  }
save(): void {
   this.heroService.updateHero(this.hero)
     .subscribe(() => this.goBack());
 }

deleteHero (hero: Hero | number): Observable<Hero> {
  const id = typeof hero === 'number' ? hero : hero.id;
  const url = `${this.heroesUrl}/${id}`;

  return this.http.delete<Hero>(url, httpOptions);
}
delete(hero: Hero): void {
  this.heroes = this.heroes.filter(h => h !== hero);
  this.heroService.deleteHero(hero).subscribe();
}
 */
// }
