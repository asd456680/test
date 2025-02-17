import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs/Observable';

import { NavController, ShowWhen } from '@ionic/angular';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { NavigationEnd } from '@angular/router';

import { AlertController } from '@ionic/angular';
import { ToastController } from '@ionic/angular';
import { LocalNotifications } from '@ionic-native/local-notifications/ngx';

import { ActionSheetController } from '@ionic/angular';
import { PickerController } from '@ionic/angular';

import * as moment from 'moment';

import { LoadingController } from '@ionic/angular';
import { NativeStorage } from '@ionic-native/native-storage/ngx';
import { HTTP } from '@ionic-native/http/ngx';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import 'rxjs/add/operator/map';
import { ChangeDetectorRef } from '@angular/core';

import { Platform } from '@ionic/angular';
import { LoginPage } from '../login/login.page';
import * as ClipboardJS from 'clipboard/dist/clipboard.min.js';
import { InAppBrowser } from '@ionic-native/in-app-browser/ngx';
// import { AdMobFree, AdMobFreeBannerConfig } from '@ionic-native/admob-free/ngx';

import { FetchService } from '../fetch.service';//1. 增加HeroService並移除HEROES
import { Push, PushObject, PushOptions } from '@ionic-native/push/ngx';


@Component({
  selector: 'app-menu',
  templateUrl: './menu.page.html',
  styleUrls: ['./menu.page.scss'],
})

export class MenuPage implements OnInit {
  constructor(private localNotifications: LocalNotifications,
    public alertController: AlertController, public toastController: ToastController,
    public navCtrl: NavController, private router: Router, private route: ActivatedRoute,
    public actionSheetController: ActionSheetController, private picker: PickerController,
    private navStorage: NativeStorage,
    private http: HTTP, private httpClient: HttpClient, public loading: LoadingController,
    private platform: Platform, private changeRef: ChangeDetectorRef, private iab: InAppBrowser// this.changeRef.detectChanges();
    , private push: Push, private fetch: FetchService//,private admob: AdMob// , private admobFree: AdMobFree
  ) { }

  objectValues = Object.values;
  objectKeys = Object.keys;

  orderByTime(prop: object) {//console.log(prop)
    var spec: any[] = Object.values(prop).sort(function (one, two) {
      //return parseInt(moment(one['createTime']).format('YYYYMMDDHHmmss')) - parseInt(moment(two['createTime']).format('YYYYMMDDHHmmss'));
      if (one['slot'] == two['slot']) {
        if (one['createTime'] == two['createTime']) {
          return one['prodName'] > two['prodName'] ? 1 : -1;
        }
        return one['createTime'] > two['createTime'] ? 1 : -1;
      }
      return parseInt(one['slot']) > parseInt(two['slot']) ? 1 : -1;
    });
    return spec;
  }
  showMonDate(prop) {
    return prop.substring(5);
  }
  stringSplit(str: string) {
    return str.split('\n');
  }
  substr(prop, start, end) {
    return prop.toString().substring(start, end);
  }
  orderByCreatTime(prop) {
    var spec: any[] = Object.values(prop).sort(function (one, two) {
      return one['createOrderTime'] > two['createOrderTime'] ? 1 : -1;
    });
    return spec;
  }
  formatBusinessDay(businessDay) {
    const daysOfWeek = ['週一', '週二', '週三', '週四', '週五', '週六', '週日'];
    let msg = '';
    for (const day of businessDay) {
      const dayIndex = parseInt(day);
      if (dayIndex >= 1 && dayIndex <= 7) {
        msg += daysOfWeek[dayIndex - 1] + ' ';
      }
    }
    return msg.trim();
  }
  //==========================
  storeId: string;

  menuType = 'list';//'list';//'grid';//photoG
  menuClass = {};
  DB_menuList;
  menuList = {};
  grid_menu = {};

  className: string;
  prodName: string;
  picture = {};

  //===========addToCart===============
  specifyList = {};
  speClassList = {}
  prod_speClass = {};
  prod_specify = {}

  addToCart = false;
  quan = 1;
  bag = [];
  required = false;

  itemRemark;

  //==========================
  shopName;
  shopLogo;
  isClosed = false;

  mealStyle = '自取';
  showDate = '立即出餐';

  //today_ = moment().format("YYYY-MM-DD");
  //===========card===========
  cartCard = false;
  barBtn = '';
  cart;
  cart_itemId = {};
  cart_length = 0;
  cartTotal = 0;

  orderkey;
  oldKey;
  //============table==============

  tableCard = false;
  table = "選擇桌號 / 排位取號";
  chooseItem;
  tableClassList;
  nameList;
  tableUpdate = false;

  //===========QRCard===============

  QRCard;
  //===========shareCard===========
  shareCard = false;
  shopUrl = '';
  shopUrlhttps = '';

  storeUrl = '';
  //==========================

  url = 'https://www.freeshops.co:3001';

  status = '';
  version = '';
  identity = '';
  lastPage;

  subscription;
  async ngOnInit() {
    console.log('ngOnInit');
    this.changeRef.detectChanges();
    await this.onEnter();

    this.subscription = this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd && event.url === '/tabs/(menu:menu)') {
        this.onEnter();
      } else {
        this.presentAddToCart(false);
      }
    });
  }
  async changeView() {//type) {
    // this.menuType = type;
    if (this.menuType == 'grid') {
      this.menuType = 'list';
    } else if (this.menuType == 'list') {
      this.menuType = 'photoG';
    } else {
      this.menuType = 'grid';
    }
    // const actionSheet = await this.actionSheetController.create({
    //   header: '切換模式？',
    //   cssClass: 'changeViewSheet',
    //   buttons: [
    //     { text: '快速模式', handler: () => { this.menuType = 'grid'; } }, /*icon: prodStatusIcon*/
    //     { text: '編輯模式', handler: () => { this.menuType = 'list'; } },
    //     { text: '圖片模式', handler: () => { this.menuType = 'photoG'; } }
    //   ]
    // });
    // await actionSheet.present();
  }

  doRefresh(event) {
    this.getDB_menu();
    this.getCart();
    setTimeout(() => {
      event.target.complete();
    }, 2000);
  }

  nowTime;
  ubermenucard = false;
  ubermenu = false;
  ubermenu1
  //  = {
  //   "menus": [
  //     {
  //       "id": "全日菜單",
  //       "title": {
  //         "translations": {
  //           "en": "全日菜單"
  //         }
  //       },
  //       "service_availability": [
  //         {
  //           "day_of_week": "monday",
  //           "time_periods": [
  //             {
  //               "start_time": "10:30",
  //               "end_time": "18:30"
  //             }
  //           ]
  //         },
  //         {
  //           "day_of_week": "tuesday",
  //           "time_periods": [
  //             {
  //               "start_time": "10:30",
  //               "end_time": "18:30"
  //             }
  //           ]
  //         },
  //         {
  //           "day_of_week": "wednesday",
  //           "time_periods": [
  //             {
  //               "start_time": "10:30",
  //               "end_time": "18:30"
  //             }
  //           ]
  //         },
  //         {
  //           "day_of_week": "thursday",
  //           "time_periods": [
  //             {
  //               "start_time": "10:30",
  //               "end_time": "18:30"
  //             }
  //           ]
  //         },
  //         {
  //           "day_of_week": "friday",
  //           "time_periods": [
  //             {
  //               "start_time": "10:30",
  //               "end_time": "18:30"
  //             }
  //           ]
  //         },
  //         {
  //           "day_of_week": "saturday",
  //           "time_periods": [
  //             {
  //               "start_time": "11:30",
  //               "end_time": "16:45"
  //             }
  //           ]
  //         },
  //         {
  //           "day_of_week": "sunday",
  //           "time_periods": [
  //             {
  //               "start_time": "11:30",
  //               "end_time": "16:45"
  //             }
  //           ]
  //         }
  //       ],
  //       "category_ids": [
  //         "人氣精選",
  //         "經典茶葉及茶包",
  //         "純茶",
  //         "天然蜂蜜-一窩蜂",
  //         "鮮果飲",
  //         "企業桶茶"
  //       ],
  //       "invisible": false
  //     }
  //   ],
  //   "categories": [
  //     {
  //       "id": "經典茶葉及茶包",
  //       "title": {
  //         "translations": {
  //           "en": "茶農紅玉茶葉＆茶包"
  //         }
  //       },
  //       "entities": [
  //         {
  //           "id": "日月潭頂級紅玉紅茶",
  //           "type": "ITEM"
  //         },
  //         {
  //           "id": "紅玉紅茶茶包",
  //           "type": "ITEM"
  //         }
  //       ]
  //     },
  //     {
  //       "id": "企業桶茶",
  //       "title": {
  //         "translations": {
  //           "en": "企業桶茶"
  //         }
  //       },
  //       "entities": []
  //     },
  //     {
  //       "id": "天然蜂蜜-一窩蜂",
  //       "title": {
  //         "translations": {
  //           "en": "天然蜂蜜-一窩蜂"
  //         }
  //       },
  //       "entities": [
  //         {
  //           "id": "天然蜂蜜水",
  //           "type": "ITEM"
  //         },
  //         {
  //           "id": "蜂蜜檸檬",
  //           "type": "ITEM"
  //         },
  //         {
  //           "id": "天然蜂蜜綠",
  //           "type": "ITEM"
  //         },
  //         {
  //           "id": "蜂蜜紅茶",
  //           "type": "ITEM"
  //         },
  //         {
  //           "id": "蜂蜜蘆薈綠",
  //           "type": "ITEM"
  //         }
  //       ]
  //     },
  //     {
  //       "id": "鮮果飲",
  //       "title": {
  //         "translations": {
  //           "en": "香檸鮮果飲"
  //         }
  //       },
  //       "entities": [
  //         {
  //           "id": "屏東九如檸檬汁",
  //           "type": "ITEM"
  //         },
  //         {
  //           "id": "檸檬綠",
  //           "type": "ITEM"
  //         },
  //         {
  //           "id": "檸檬紅茶",
  //           "type": "ITEM"
  //         },
  //         {
  //           "id": "凍頂檸檬",
  //           "type": "ITEM"
  //         }
  //       ]
  //     },
  //     {
  //       "id": "純茶",
  //       "title": {
  //         "translations": {
  //           "en": "台灣茶旅-自坊茶園"
  //         }
  //       },
  //       "entities": [
  //         {
  //           "id": "果香紅玉紅茶",
  //           "type": "ITEM"
  //         },
  //         {
  //           "id": "半熟香烏龍",
  //           "type": "ITEM"
  //         },
  //         {
  //           "id": "自然金萱青茶",
  //           "type": "ITEM"
  //         },
  //         {
  //           "id": "波椰紅茶",
  //           "type": "ITEM"
  //         }
  //       ]
  //     },
  //     {
  //       "id": "人氣精選",
  //       "title": {
  //         "translations": {
  //           "en": "酪農人氣精選"
  //         }
  //       },
  //       "entities": [
  //         {
  //           "id": "台灣純粹茶旅＋單一牧場鮮乳",
  //           "type": "ITEM"
  //         },
  //         {
  //           "id": "厚奶鮮奶茶",
  //           "type": "ITEM"
  //         },
  //         {
  //           "id": "芒果青茶"
  //         },
  //         {
  //           "id": "芒果滿滿",
  //           "type": "ITEM"
  //         },
  //         {
  //           "id": "芒果鮮奶酪_82468"
  //         },
  //         {
  //           "id": "果香紅玉鮮奶茶",
  //           "type": "ITEM"
  //         },
  //         {
  //           "id": "金萱輕鮮奶茶",
  //           "type": "ITEM"
  //         },
  //         {
  //           "id": "半熟香烏龍鮮奶茶",
  //           "type": "ITEM"
  //         },
  //         {
  //           "id": "古坑柳丁青茶",
  //           "type": "ITEM"
  //         },
  //         {
  //           "id": "黑糖脆粒鮮奶茶",
  //           "type": "ITEM"
  //         },
  //         {
  //           "id": "阿華田鮮奶",
  //           "type": "ITEM"
  //         },
  //         {
  //           "id": "梅嶺脆梅梅汁綠",
  //           "type": "ITEM"
  //         },
  //         {
  //           "id": "可爾必思多多綠",
  //           "type": "ITEM"
  //         },
  //         {
  //           "id": "頂級純釀梅汁-南投梅嶺"
  //         },
  //         {
  //           "id": "芒果鮮奶酪"
  //         },
  //         {
  //           "id": "草莓滿滿🍓",
  //           "type": "ITEM"
  //         }
  //       ]
  //     }
  //   ],
  //   "items": [
  //     {
  //       "id": "主恩牧場",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "主恩牧場"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": ""
  //         }
  //       },
  //       "image_url": "",
  //       "price_info": {
  //         "price": 0,
  //         "overrides": []
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": [
  //           {
  //             "context_type": "MODIFIER_GROUP",
  //             "context_value": "鮮乳選擇",
  //             "quantity": {
  //               "max_permitted": 1
  //             }
  //           }
  //         ]
  //       },
  //       "suspension_info": {
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": null,
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "小芋圓",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "小芋圓"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": "內含芋頭顆粒"
  //         }
  //       },
  //       "image_url": "",
  //       "price_info": {
  //         "price": 500,
  //         "overrides": [
  //           {
  //             "context_type": "MODIFIER_GROUP",
  //             "context_value": "選擇加料",
  //             "price": 1000
  //           }
  //         ]
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": []
  //       },
  //       "suspension_info": {
  //         "suspension": {
  //           "suspend_until": 8640000000
  //         },
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "alcoholic_items": 0,
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": null,
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "古坑柳丁青茶",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "古坑柳丁青茶"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": "雲林古坑柳丁原汁搭配金萱青茶．7分糖以上建議"
  //         }
  //       },
  //       "image_url": "https://d1ralsognjng37.cloudfront.net/ffe942e3-cbf4-4dfd-abb3-28171cf43ab9.jpeg",
  //       "price_info": {
  //         "price": 7900,
  //         "overrides": []
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": []
  //       },
  //       "suspension_info": {
  //         "suspension": {
  //           "suspend_until": 1717531200
  //         },
  //         "overrides": []
  //       },
  //       "modifier_group_ids": {
  //         "ids": [
  //           "選擇加料",
  //           "甜度選擇",
  //           "飲品溫度"
  //         ],
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "alcoholic_items": 0,
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": [],
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "日月潭頂級紅玉紅茶",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "頂級手採紅玉紅茶-茶條"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": "完整茶條，自用送禮都合適\n產區：南投魚池鄉。\n栽種：自然農法。\n容量：150克4兩。\n節氣：夏天。"
  //         }
  //       },
  //       "image_url": "https://d1ralsognjng37.cloudfront.net/46ce745c-3dd2-454d-8eba-851440c0937c.jpeg",
  //       "price_info": {
  //         "price": 69000,
  //         "overrides": []
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": []
  //       },
  //       "suspension_info": {
  //         "suspension": {
  //           "suspend_until": 1731427409
  //         },
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "alcoholic_items": 0,
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": null,
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "梅嶺脆梅梅汁綠",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "頂級純釀脆梅梅汁綠-南投梅嶺"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": "南投梅嶺2年陳釀天然梅汁．七分甜建議"
  //         }
  //       },
  //       "image_url": "https://d1ralsognjng37.cloudfront.net/3117f58a-a8a2-4cac-a226-73d67e749232.jpeg",
  //       "price_info": {
  //         "price": 6900,
  //         "overrides": []
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": []
  //       },
  //       "suspension_info": {
  //         "suspension": {
  //           "suspend_until": 1717531200
  //         },
  //         "overrides": []
  //       },
  //       "modifier_group_ids": {
  //         "ids": [
  //           "選擇加料",
  //           "甜度選擇",
  //           "飲品溫度"
  //         ],
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "alcoholic_items": 0,
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": [],
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "頂級純釀梅汁-南投梅嶺",
  //       "title": {
  //         "translations": {
  //           "en": "頂級純釀梅汁-南投梅嶺"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": "酪農選用\n南投梅嶺2年純釀梅汁\n沒有強烈的酸澀味\n口感微酸潤口。\n不是一般的鹹酸梅\n建議半糖-全糖"
  //         }
  //       },
  //       "image_url": "https://d1ralsognjng37.cloudfront.net/c9ed4487-61fb-4835-b6a5-129ad60ce4c8.jpeg",
  //       "price_info": {
  //         "price": 6500,
  //         "overrides": []
  //       },
  //       "suspension_info": {
  //         "suspension": {
  //           "suspend_until": 1723492800
  //         },
  //         "overrides": []
  //       },
  //       "modifier_group_ids": {
  //         "ids": [
  //           "甜度選擇",
  //           "飲品溫度",
  //           "選擇加料"
  //         ],
  //         "overrides": []
  //       },
  //       "tax_info": {},
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "alcoholic_items": 0,
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": [],
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "半熟香烏龍",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "台灣茶旅-半熟香烏龍"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": "產區：南投鹿谷凍頂山。\n風味：自然清爽大麥香。\n建議：微糖即可。"
  //         }
  //       },
  //       "image_url": "",
  //       "price_info": {
  //         "price": 4500,
  //         "overrides": []
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": []
  //       },
  //       "suspension_info": {
  //         "suspension": {
  //           "suspend_until": 8640000000
  //         },
  //         "overrides": []
  //       },
  //       "modifier_group_ids": {
  //         "ids": [
  //           "選擇加料",
  //           "甜度選擇",
  //           "飲品溫度"
  //         ],
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "alcoholic_items": 0,
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": [],
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "芒果青茶",
  //       "title": {
  //         "translations": {
  //           "en": "芒果青茶"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": "新鮮愛文搭配台灣金萱青茶\n每口都有滿滿的芒果果肉"
  //         }
  //       },
  //       "image_url": "https://tb-static.uber.com/prod/image-proc/processed_images/fe4589f2e79fc073ae4fd9d8c4434fc3/f0d1762b91fd823a1aa9bd0dab5c648d.jpeg",
  //       "price_info": {
  //         "price": 7900,
  //         "overrides": []
  //       },
  //       "suspension_info": {
  //         "suspension": {
  //           "suspend_until": 3305079313
  //         },
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "vat_rate_percentage": 5
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "alcoholic_items": 0,
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_type": "BEVERAGE",
  //         "product_traits": [],
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "波椰紅茶",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "波椰紅茶"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": ""
  //         }
  //       },
  //       "price_info": {
  //         "price": 5900,
  //         "overrides": []
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": []
  //       },
  //       "suspension_info": {
  //         "overrides": []
  //       },
  //       "modifier_group_ids": {
  //         "ids": [
  //           "紅茶更換",
  //           "選擇加料",
  //           "甜度選擇",
  //           "飲品溫度"
  //         ],
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "alcoholic_items": 0,
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": [],
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "紅茶",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "紅玉紅茶"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": ""
  //         }
  //       },
  //       "image_url": "",
  //       "price_info": {
  //         "price": 0,
  //         "overrides": []
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": []
  //       },
  //       "suspension_info": {
  //         "suspension": {
  //           "suspend_until": 1712865600
  //         },
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "alcoholic_items": 0,
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": null,
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "無糖",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "無糖"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": ""
  //         }
  //       },
  //       "image_url": "",
  //       "price_info": {
  //         "price": 0,
  //         "overrides": [
  //           {
  //             "context_type": "MODIFIER_GROUP",
  //             "context_value": "甜度選擇",
  //             "price": 0
  //           }
  //         ]
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": [
  //           {
  //             "context_type": "MODIFIER_GROUP",
  //             "context_value": "甜度選擇",
  //             "quantity": {
  //               "max_permitted": 1
  //             }
  //           }
  //         ]
  //       },
  //       "suspension_info": {
  //         "suspension": {
  //           "suspend_until": 1655222399
  //         },
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": null,
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "禾香牧場",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "禾香牧場"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": ""
  //         }
  //       },
  //       "image_url": "",
  //       "price_info": {
  //         "price": 0,
  //         "overrides": []
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": [
  //           {
  //             "context_type": "MODIFIER_GROUP",
  //             "context_value": "鮮乳選擇",
  //             "quantity": {
  //               "max_permitted": 1
  //             }
  //           }
  //         ]
  //       },
  //       "suspension_info": {
  //         "suspension": {
  //           "suspend_until": 8640000000
  //         },
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": null,
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "青茶",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "金萱青茶"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": ""
  //         }
  //       },
  //       "image_url": "",
  //       "price_info": {
  //         "price": 0,
  //         "overrides": []
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": [
  //           {
  //             "context_type": "MODIFIER_GROUP",
  //             "context_value": "紅茶更換",
  //             "quantity": {
  //               "max_permitted": 1
  //             }
  //           }
  //         ]
  //       },
  //       "suspension_info": {
  //         "suspension": {
  //           "suspend_until": 1717531200
  //         },
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "alcoholic_items": 0,
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": null,
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "波芋",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "波霸+小芋圓各半"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": ""
  //         }
  //       },
  //       "image_url": "",
  //       "price_info": {
  //         "price": 500,
  //         "overrides": [
  //           {
  //             "context_type": "MODIFIER_GROUP",
  //             "context_value": "選擇加料",
  //             "price": 1000
  //           }
  //         ]
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": []
  //       },
  //       "suspension_info": {
  //         "suspension": {
  //           "suspend_until": 8640000000
  //         },
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "alcoholic_items": 0,
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": null,
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "果香紅玉紅茶",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "台灣茶旅-日月潭-紅玉紅茶"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": "酪農產地選茶\n取自日月潭紅玉。\n自然豐富果香。\n是美好台灣紅茶的風味\n無糖微糖建議"
  //         }
  //       },
  //       "image_url": "https://tb-static.uber.com/prod/eats-approver/ebe18bee-5a6e-4e00-81ba-f924b38e0fd6.jpeg",
  //       "price_info": {
  //         "price": 4500,
  //         "overrides": []
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": []
  //       },
  //       "suspension_info": {
  //         "suspension": {
  //           "suspend_until": 1712865600
  //         },
  //         "overrides": []
  //       },
  //       "modifier_group_ids": {
  //         "ids": [
  //           "選擇加料",
  //           "甜度選擇",
  //           "飲品溫度"
  //         ],
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "alcoholic_items": 0,
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "CAT_PREPARED_FOOD",
  //             "TEMP_HEATED"
  //           ],
  //           "source": "MANUAL"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": null,
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "果香紅玉鮮奶茶",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "果香紅玉鮮奶茶"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": "米其林2星台灣紅玉＋牧場鮮乳。\n純粹果香鮮奶茶的美好體驗。\n微糖建議。"
  //         }
  //       },
  //       "image_url": "https://d1ralsognjng37.cloudfront.net/1971fe31-a527-4da6-b735-231ea7c6846d.jpeg",
  //       "price_info": {
  //         "price": 7900,
  //         "overrides": []
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": []
  //       },
  //       "suspension_info": {
  //         "suspension": {
  //           "suspend_until": 1712865600
  //         },
  //         "overrides": []
  //       },
  //       "modifier_group_ids": {
  //         "ids": [
  //           "選擇加料",
  //           "甜度選擇",
  //           "飲品溫度",
  //           "鮮乳選擇"
  //         ],
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "alcoholic_items": 0,
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": [],
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "芒果滿滿",
  //       "title": {
  //         "translations": {
  //           "en": "芒果滿滿"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": "香濃滿滿的愛文芒果+滑順的鮮奶霜。\n是酪農5-9月超人氣飲品\n\n🛵店內另有鮮乳飲料外送服務\n🛵店內另有鮮乳飲料外送服務"
  //         }
  //       },
  //       "image_url": "https://d1ralsognjng37.cloudfront.net/c0ea8fb2-59c5-4025-a5be-78f25f61b636.jpeg",
  //       "price_info": {
  //         "price": 10900,
  //         "overrides": []
  //       },
  //       "suspension_info": {
  //         "suspension": {
  //           "suspend_until": 3303610619
  //         },
  //         "overrides": []
  //       },
  //       "tax_info": {},
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "alcoholic_items": 0,
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_COLD"
  //           ],
  //           "source": "MANUAL"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": [],
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "正常蜜",
  //       "title": {
  //         "translations": {
  //           "en": "正常蜜（純蜂蜜建議正常蜜）"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": ""
  //         }
  //       },
  //       "price_info": {
  //         "price": 0,
  //         "overrides": [
  //           {
  //             "context_type": "MODIFIER_GROUP",
  //             "context_value": "蜂蜜專用",
  //             "price": 0
  //           }
  //         ]
  //       },
  //       "quantity_info": {
  //         "overrides": [
  //           {
  //             "context_type": "MODIFIER_GROUP",
  //             "context_value": "蜂蜜專用",
  //             "quantity": {
  //               "max_permitted": 1,
  //               "default_quantity": 1
  //             }
  //           }
  //         ]
  //       },
  //       "suspension_info": {
  //         "suspension": {
  //           "suspend_until": 1679932799
  //         },
  //         "overrides": []
  //       },
  //       "tax_info": {},
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "alcoholic_items": 0,
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": null,
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "多冰",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "多冰"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": ""
  //         }
  //       },
  //       "image_url": "",
  //       "price_info": {
  //         "price": 0,
  //         "overrides": [
  //           {
  //             "context_type": "MODIFIER_GROUP",
  //             "context_value": "飲品溫度",
  //             "price": 0
  //           }
  //         ]
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": [
  //           {
  //             "context_type": "MODIFIER_GROUP",
  //             "context_value": "飲品溫度",
  //             "quantity": {}
  //           }
  //         ]
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": null,
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "溫熱",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "溫熱"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": ""
  //         }
  //       },
  //       "image_url": "",
  //       "price_info": {
  //         "price": 0,
  //         "overrides": [
  //           {
  //             "context_type": "MODIFIER_GROUP",
  //             "context_value": "飲品溫度",
  //             "price": 0
  //           }
  //         ]
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": [
  //           {
  //             "context_type": "MODIFIER_GROUP",
  //             "context_value": "飲品溫度",
  //             "quantity": {}
  //           }
  //         ]
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": null,
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "烏龍茶",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "半熟烏龍"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": ""
  //         }
  //       },
  //       "image_url": "",
  //       "price_info": {
  //         "price": 0,
  //         "overrides": []
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": [
  //           {
  //             "context_type": "MODIFIER_GROUP",
  //             "context_value": "紅茶更換",
  //             "quantity": {
  //               "max_permitted": 1
  //             }
  //           }
  //         ]
  //       },
  //       "suspension_info": {
  //         "suspension": {
  //           "suspend_until": 8640000000
  //         },
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "alcoholic_items": 0,
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": null,
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "檸檬紅茶",
  //       "title": {
  //         "translations": {
  //           "en": "檸檬紅茶"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": "天然豐富🍋萊姆檸檬香。\n大杯七分建議。"
  //         }
  //       },
  //       "price_info": {
  //         "price": 5900,
  //         "overrides": []
  //       },
  //       "suspension_info": {
  //         "suspension": {
  //           "suspend_until": 1712865600
  //         },
  //         "overrides": []
  //       },
  //       "modifier_group_ids": {
  //         "ids": [
  //           "甜度選擇",
  //           "飲品溫度"
  //         ],
  //         "overrides": []
  //       },
  //       "tax_info": {},
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "alcoholic_items": 0,
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": [],
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "初鹿牧場",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "初鹿牧場"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": ""
  //         }
  //       },
  //       "image_url": "",
  //       "price_info": {
  //         "price": 0,
  //         "overrides": []
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": [
  //           {
  //             "context_type": "MODIFIER_GROUP",
  //             "context_value": "鮮乳選擇",
  //             "quantity": {
  //               "max_permitted": 1
  //             }
  //           }
  //         ]
  //       },
  //       "suspension_info": {
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": null,
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "椰果",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "椰果"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": ""
  //         }
  //       },
  //       "image_url": "",
  //       "price_info": {
  //         "price": 500,
  //         "overrides": [
  //           {
  //             "context_type": "MODIFIER_GROUP",
  //             "context_value": "選擇加料",
  //             "price": 1000
  //           }
  //         ]
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": []
  //       },
  //       "suspension_info": {
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": null,
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "蜂蜜紅茶",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "天然蜂蜜紅茶"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": "正常蜜建議。純天然蜂蜜-一窩蜂"
  //         }
  //       },
  //       "price_info": {
  //         "price": 6900,
  //         "overrides": []
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": []
  //       },
  //       "suspension_info": {
  //         "suspension": {
  //           "suspend_until": 8640000000
  //         },
  //         "overrides": []
  //       },
  //       "modifier_group_ids": {
  //         "ids": [
  //           "蜂蜜專用",
  //           "飲品溫度"
  //         ],
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "alcoholic_items": 0,
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": [],
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "5分糖",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "5分糖"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": ""
  //         }
  //       },
  //       "image_url": "",
  //       "price_info": {
  //         "price": 0,
  //         "overrides": [
  //           {
  //             "context_type": "MODIFIER_GROUP",
  //             "context_value": "甜度選擇",
  //             "price": 0
  //           }
  //         ]
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": [
  //           {
  //             "context_type": "MODIFIER_GROUP",
  //             "context_value": "甜度選擇",
  //             "quantity": {
  //               "max_permitted": 1
  //             }
  //           }
  //         ]
  //       },
  //       "suspension_info": {
  //         "suspension": {
  //           "suspend_until": 1639583999
  //         },
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": null,
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "常溫",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "常溫"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": ""
  //         }
  //       },
  //       "image_url": "",
  //       "price_info": {
  //         "price": 0,
  //         "overrides": [
  //           {
  //             "context_type": "MODIFIER_GROUP",
  //             "context_value": "飲品溫度",
  //             "price": 0
  //           }
  //         ]
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": [
  //           {
  //             "context_type": "MODIFIER_GROUP",
  //             "context_value": "飲品溫度",
  //             "quantity": {}
  //           }
  //         ]
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": null,
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "紅玉紅茶茶包",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "手採紅玉茶包-台灣頂尖紅茶"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": "選用手採紅玉尖芽，酪農小批量茶農限定訂制。\n產區：南投魚池鄉。\n容量：10包\n"
  //         }
  //       },
  //       "image_url": "https://d1ralsognjng37.cloudfront.net/d3033c37-9d85-4a14-a54c-f27ec08f3a29.jpeg",
  //       "price_info": {
  //         "price": 19000,
  //         "overrides": []
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": []
  //       },
  //       "suspension_info": {
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "alcoholic_items": 0,
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": null,
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "黑糖脆粒鮮奶茶",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "黑糖脆粒鮮奶茶"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": "新竹寶山糖廠。\n只有黑糖原力原粒。\n大杯正常甜建議。"
  //         }
  //       },
  //       "image_url": "https://tb-static.uber.com/prod/eats-approver/603cddf1-fe50-4936-80a9-83875e4b3933.jpeg",
  //       "price_info": {
  //         "price": 7900,
  //         "overrides": []
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": []
  //       },
  //       "suspension_info": {
  //         "suspension": {
  //           "suspend_until": 1712865600
  //         },
  //         "overrides": []
  //       },
  //       "modifier_group_ids": {
  //         "ids": [
  //           "選擇加料",
  //           "黑糖甜度",
  //           "飲品溫度",
  //           "鮮乳選擇"
  //         ],
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "alcoholic_items": 0,
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": [],
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "波霸",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "招牌波霸（Q糯口感）"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": ""
  //         }
  //       },
  //       "image_url": "",
  //       "price_info": {
  //         "price": 500,
  //         "overrides": [
  //           {
  //             "context_type": "MODIFIER_GROUP",
  //             "context_value": "選擇加料",
  //             "price": 1000
  //           }
  //         ]
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": []
  //       },
  //       "suspension_info": {
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "alcoholic_items": 0,
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": null,
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "蜂蜜蘆薈綠",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "蜂蜜蘆薈綠"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": ""
  //         }
  //       },
  //       "image_url": "",
  //       "price_info": {
  //         "price": 6000,
  //         "overrides": []
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": []
  //       },
  //       "suspension_info": {
  //         "suspension": {
  //           "suspend_until": 8640000000
  //         },
  //         "overrides": []
  //       },
  //       "modifier_group_ids": {
  //         "ids": [
  //           "蜂蜜專用",
  //           "飲品溫度"
  //         ],
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "alcoholic_items": 0,
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": null,
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "可爾必思多多綠",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "可爾必思多多綠"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": "餐飲限定可爾必思．微糖建議"
  //         }
  //       },
  //       "image_url": "",
  //       "price_info": {
  //         "price": 6500,
  //         "overrides": []
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": []
  //       },
  //       "suspension_info": {
  //         "suspension": {
  //           "suspend_until": 8640000000
  //         },
  //         "overrides": []
  //       },
  //       "modifier_group_ids": {
  //         "ids": [
  //           "選擇加料",
  //           "甜度選擇",
  //           "飲品溫度"
  //         ],
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "alcoholic_items": 0,
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": [],
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "台灣純粹茶旅＋單一牧場鮮乳",
  //       "title": {
  //         "translations": {
  //           "en": "台灣在地茶園&牧場鮮乳"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": "酪農早期源益產地攝影。\n結識土地勤懇的故事。\n珍惜這分真誠。\n選用台灣茶葉自然培酵的美好香氣。\n與單一牧場純粹乳源。\n最後再由紅玉茶廠師傅的支持。\n才完整一份酪農高品質的台灣牧場茶旅。\n10杯起送-寶僑萬芳\n15杯起送-大坪林景美七張\n來電預定0919272932\n店內價優惠"
  //         }
  //       },
  //       "price_info": {
  //         "price": 0,
  //         "overrides": []
  //       },
  //       "suspension_info": {
  //         "suspension": {
  //           "suspend_until": 1710619200
  //         },
  //         "overrides": []
  //       },
  //       "tax_info": {},
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "alcoholic_items": 0,
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": null,
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "半熟香烏龍鮮奶茶",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "半熟香烏龍鮮奶茶"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": "南投鹿谷半熟烏龍。\n自然培酵的豐富大麥香。\n大杯。微糖以上建議。"
  //         }
  //       },
  //       "image_url": "https://d1ralsognjng37.cloudfront.net/a6ea0a28-2f55-4a6e-b84b-1b81e2a65f9e.jpeg",
  //       "price_info": {
  //         "price": 7900,
  //         "overrides": []
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": []
  //       },
  //       "suspension_info": {
  //         "suspension": {
  //           "suspend_until": 8640000000
  //         },
  //         "overrides": []
  //       },
  //       "modifier_group_ids": {
  //         "ids": [
  //           "選擇加料",
  //           "甜度選擇",
  //           "飲品溫度",
  //           "鮮乳選擇"
  //         ],
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "alcoholic_items": 0,
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": [],
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "天然蜂蜜水",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "天然蜂蜜水"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": "正常蜜限定。純一窩蜂蜂蜜。"
  //         }
  //       },
  //       "price_info": {
  //         "price": 6900,
  //         "overrides": []
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": []
  //       },
  //       "suspension_info": {
  //         "suspension": {
  //           "suspend_until": 8640000000
  //         },
  //         "overrides": []
  //       },
  //       "modifier_group_ids": {
  //         "ids": [
  //           "蜂蜜專用",
  //           "飲品溫度"
  //         ],
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "alcoholic_items": 0,
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": [],
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "厚奶鮮奶茶",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "厚奶鮮奶茶"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": "牧場鮮奶增量30%。\n大杯。"
  //         }
  //       },
  //       "image_url": "https://d1ralsognjng37.cloudfront.net/594c9af6-36d7-4746-ab9c-43e7b4a3f420.jpeg",
  //       "price_info": {
  //         "price": 8900,
  //         "overrides": []
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": []
  //       },
  //       "suspension_info": {
  //         "suspension": {
  //           "suspend_until": 1712779200
  //         },
  //         "overrides": []
  //       },
  //       "modifier_group_ids": {
  //         "ids": [
  //           "茶選擇",
  //           "甜度選擇",
  //           "飲品溫度",
  //           "選擇加料",
  //           "鮮乳選擇"
  //         ],
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "alcoholic_items": 0,
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": [],
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "草莓滿滿🍓",
  //       "title": {
  //         "translations": {
  //           "en": "草莓滿滿🍓甜冰固定"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": "大湖草莓🍓\n法國鐵塔🇫🇷動物鮮奶霜\n歡迎門店購買，\n享受超值優惠！"
  //         }
  //       },
  //       "image_url": "https://tb-static.uber.com/prod/eats-approver/pep-fractal/18e94124-847e-4af9-9678-0ab4bf5aab18-33cda3c7-5e7d-469a-9ded-b09cdd07dbed.jpeg",
  //       "price_info": {
  //         "price": 12500,
  //         "overrides": []
  //       },
  //       "suspension_info": {
  //         "suspension": {
  //           "suspend_until": 3291083469
  //         },
  //         "overrides": []
  //       },
  //       "tax_info": {},
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "alcoholic_items": 0,
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": [],
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "屏東九如檸檬汁",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "屏東九如檸檬汁"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": "天然豐富🍋檸檬香。\n大杯。七分以上建議。"
  //         }
  //       },
  //       "image_url": "",
  //       "price_info": {
  //         "price": 4900,
  //         "overrides": []
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": []
  //       },
  //       "suspension_info": {
  //         "overrides": []
  //       },
  //       "modifier_group_ids": {
  //         "ids": [
  //           "甜度選擇",
  //           "飲品溫度",
  //           "選擇加料"
  //         ],
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "alcoholic_items": 0,
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": [],
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "阿華田鮮奶",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "阿華田鮮奶"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": "家用醇香可可。"
  //         }
  //       },
  //       "price_info": {
  //         "price": 7900,
  //         "overrides": []
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": []
  //       },
  //       "suspension_info": {
  //         "suspension": {
  //           "suspend_until": 1710619200
  //         },
  //         "overrides": []
  //       },
  //       "modifier_group_ids": {
  //         "ids": [
  //           "選擇加料",
  //           "甜度選擇",
  //           "飲品溫度",
  //           "鮮乳選擇"
  //         ],
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "alcoholic_items": 0,
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": [],
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "微冰",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "微冰"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": ""
  //         }
  //       },
  //       "image_url": "",
  //       "price_info": {
  //         "price": 0,
  //         "overrides": [
  //           {
  //             "context_type": "MODIFIER_GROUP",
  //             "context_value": "飲品溫度",
  //             "price": 0
  //           }
  //         ]
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": [
  //           {
  //             "context_type": "MODIFIER_GROUP",
  //             "context_value": "飲品溫度",
  //             "quantity": {}
  //           }
  //         ]
  //       },
  //       "suspension_info": {
  //         "suspension": {
  //           "suspend_until": 1673193599
  //         },
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": null,
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "七分蜜",
  //       "title": {
  //         "translations": {
  //           "en": "七分蜜"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": ""
  //         }
  //       },
  //       "price_info": {
  //         "price": 0,
  //         "overrides": [
  //           {
  //             "context_type": "MODIFIER_GROUP",
  //             "context_value": "蜂蜜專用",
  //             "price": 0
  //           }
  //         ]
  //       },
  //       "quantity_info": {
  //         "overrides": [
  //           {
  //             "context_type": "MODIFIER_GROUP",
  //             "context_value": "蜂蜜專用",
  //             "quantity": {
  //               "max_permitted": 1
  //             }
  //           }
  //         ]
  //       },
  //       "suspension_info": {
  //         "suspension": {
  //           "suspend_until": 1679932799
  //         },
  //         "overrides": []
  //       },
  //       "tax_info": {},
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "alcoholic_items": 0,
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": null,
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "蜂蜜檸檬",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "蜂蜜檸檬"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": "正常蜜建議。純一窩蜂蜂蜜無調和＋萊姆香檸🍋"
  //         }
  //       },
  //       "image_url": "",
  //       "price_info": {
  //         "price": 6500,
  //         "overrides": []
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": []
  //       },
  //       "suspension_info": {
  //         "suspension": {
  //           "suspend_until": 8640000000
  //         },
  //         "overrides": []
  //       },
  //       "modifier_group_ids": {
  //         "ids": [
  //           "飲品溫度",
  //           "蜂蜜專用"
  //         ],
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "alcoholic_items": 0,
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": [],
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "自然金萱青茶",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "自然金萱青茶"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": "產區：南投竹山。\n風味：自然清香沒有奇怪的奶香。\n建議：無糖即可。"
  //         }
  //       },
  //       "image_url": "",
  //       "price_info": {
  //         "price": 4500,
  //         "overrides": []
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": []
  //       },
  //       "suspension_info": {
  //         "suspension": {
  //           "suspend_until": 1717531200
  //         },
  //         "overrides": []
  //       },
  //       "modifier_group_ids": {
  //         "ids": [
  //           "選擇加料",
  //           "甜度選擇",
  //           "飲品溫度"
  //         ],
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "alcoholic_items": 0,
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": [],
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "3分糖",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "3分糖"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": ""
  //         }
  //       },
  //       "image_url": "",
  //       "price_info": {
  //         "price": 0,
  //         "overrides": [
  //           {
  //             "context_type": "MODIFIER_GROUP",
  //             "context_value": "甜度選擇",
  //             "price": 0
  //           }
  //         ]
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": [
  //           {
  //             "context_type": "MODIFIER_GROUP",
  //             "context_value": "甜度選擇",
  //             "quantity": {
  //               "max_permitted": 1
  //             }
  //           }
  //         ]
  //       },
  //       "suspension_info": {
  //         "suspension": {
  //           "suspend_until": 1673193599
  //         },
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "alcoholic_items": 0,
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": null,
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "全糖",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "全糖"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": "建議甜度"
  //         }
  //       },
  //       "image_url": "",
  //       "price_info": {
  //         "price": 0,
  //         "overrides": [
  //           {
  //             "context_type": "MODIFIER_GROUP",
  //             "context_value": "甜度選擇",
  //             "price": 0
  //           },
  //           {
  //             "context_type": "MODIFIER_GROUP",
  //             "context_value": "黑糖甜度",
  //             "price": 0
  //           }
  //         ]
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": [
  //           {
  //             "context_type": "MODIFIER_GROUP",
  //             "context_value": "甜度選擇",
  //             "quantity": {
  //               "max_permitted": 1
  //             }
  //           },
  //           {
  //             "context_type": "MODIFIER_GROUP",
  //             "context_value": "黑糖甜度",
  //             "quantity": {
  //               "max_permitted": 1
  //             }
  //           }
  //         ]
  //       },
  //       "suspension_info": {
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "alcoholic_items": 0,
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": null,
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "金萱輕鮮奶茶",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "金萱青鮮奶茶"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": ""
  //         }
  //       },
  //       "image_url": "https://d1ralsognjng37.cloudfront.net/bc2e3f89-c990-4e60-8c66-cabf2255e8d7.jpeg",
  //       "price_info": {
  //         "price": 7900,
  //         "overrides": []
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": []
  //       },
  //       "suspension_info": {
  //         "suspension": {
  //           "suspend_until": 1717531200
  //         },
  //         "overrides": []
  //       },
  //       "modifier_group_ids": {
  //         "ids": [
  //           "選擇加料",
  //           "鮮乳選擇",
  //           "甜度選擇",
  //           "飲品溫度"
  //         ],
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "alcoholic_items": 0,
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": [],
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "凍頂檸檬",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "凍頂檸檬"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": "天然豐富🍋萊姆檸檬香，醇厚烏龍的強烈風味。\n大杯。七分以上建議。"
  //         }
  //       },
  //       "price_info": {
  //         "price": 6900,
  //         "overrides": []
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": []
  //       },
  //       "suspension_info": {
  //         "suspension": {
  //           "suspend_until": 8640000000
  //         },
  //         "overrides": []
  //       },
  //       "modifier_group_ids": {
  //         "ids": [
  //           "甜度選擇",
  //           "飲品溫度"
  //         ],
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "alcoholic_items": 0,
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": [],
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "去冰",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "去冰"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": ""
  //         }
  //       },
  //       "image_url": "",
  //       "price_info": {
  //         "price": 0,
  //         "overrides": [
  //           {
  //             "context_type": "MODIFIER_GROUP",
  //             "context_value": "飲品溫度",
  //             "price": 0
  //           }
  //         ]
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": [
  //           {
  //             "context_type": "MODIFIER_GROUP",
  //             "context_value": "飲品溫度",
  //             "quantity": {}
  //           }
  //         ]
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": null,
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "天然蜂蜜綠",
  //       "title": {
  //         "translations": {
  //           "en": "天然蜂蜜綠"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": "正常蜜建議。純天然蜂蜜-一窩蜂"
  //         }
  //       },
  //       "price_info": {
  //         "price": 6900,
  //         "overrides": []
  //       },
  //       "quantity_info": {
  //         "overrides": []
  //       },
  //       "suspension_info": {
  //         "suspension": {
  //           "suspend_until": 8640000000
  //         },
  //         "overrides": []
  //       },
  //       "modifier_group_ids": {
  //         "ids": [
  //           "蜂蜜專用",
  //           "飲品溫度"
  //         ],
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "vat_rate_percentage": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "alcoholic_items": 0,
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": [],
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "7分糖",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "7分糖"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": ""
  //         }
  //       },
  //       "image_url": "",
  //       "price_info": {
  //         "price": 0,
  //         "overrides": [
  //           {
  //             "context_type": "MODIFIER_GROUP",
  //             "context_value": "甜度選擇",
  //             "price": 0
  //           },
  //           {
  //             "context_type": "MODIFIER_GROUP",
  //             "context_value": "黑糖甜度",
  //             "price": 0
  //           }
  //         ]
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": [
  //           {
  //             "context_type": "MODIFIER_GROUP",
  //             "context_value": "甜度選擇",
  //             "quantity": {
  //               "max_permitted": 1
  //             }
  //           },
  //           {
  //             "context_type": "MODIFIER_GROUP",
  //             "context_value": "黑糖甜度",
  //             "quantity": {
  //               "max_permitted": 1
  //             }
  //           }
  //         ]
  //       },
  //       "suspension_info": {
  //         "suspension": {
  //           "suspend_until": 1673193599
  //         },
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": null,
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "檸檬綠",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "檸檬綠"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": "天然豐富🍋檸檬香。\n大杯七分建議。"
  //         }
  //       },
  //       "image_url": "",
  //       "price_info": {
  //         "price": 5900,
  //         "overrides": []
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": []
  //       },
  //       "suspension_info": {
  //         "suspension": {
  //           "suspend_until": 1717531200
  //         },
  //         "overrides": []
  //       },
  //       "modifier_group_ids": {
  //         "ids": [
  //           "甜度選擇",
  //           "飲品溫度"
  //         ],
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "alcoholic_items": 0,
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": [],
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "吉蒸牧場",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "吉蒸牧場"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": ""
  //         }
  //       },
  //       "image_url": "",
  //       "price_info": {
  //         "price": 0,
  //         "overrides": [
  //           {
  //             "context_type": "MODIFIER_GROUP",
  //             "context_value": "鮮乳選擇",
  //             "price": 0
  //           }
  //         ]
  //       },
  //       "quantity_info": {
  //         "quantity": {},
  //         "overrides": [
  //           {
  //             "context_type": "MODIFIER_GROUP",
  //             "context_value": "鮮乳選擇",
  //             "quantity": {
  //               "max_permitted": 1
  //             }
  //           }
  //         ]
  //       },
  //       "suspension_info": {
  //         "suspension": {
  //           "suspend_until": 1693670399
  //         },
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "tax_rate": 0
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": null,
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "芒果鮮奶酪",
  //       "title": {
  //         "translations": {
  //           "en": "草莓鮮奶酪"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": "季節限定，酪農濃郁手作\n最好原料給最好的你\n❤️初鹿鮮奶\n❤️鐵塔鮮奶油\n❤️不加一滴水\n❤️大湖草莓整顆新鮮"
  //         }
  //       },
  //       "image_url": "https://tb-static.uber.com/prod/eats-approver/add14383-233e-4d4e-9ab5-80af54be5d09.jpeg",
  //       "price_info": {
  //         "price": 28800,
  //         "overrides": []
  //       },
  //       "suspension_info": {
  //         "suspension": {
  //           "suspend_until": 8640000000
  //         },
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "vat_rate_percentage": 5
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "alcoholic_items": 0,
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_HEATED",
  //             "CAT_PREPARED_FOOD"
  //           ],
  //           "source": "DEFAULT"
  //         }
  //       },
  //       "product_info": {
  //         "product_type": "FOOD",
  //         "product_traits": [],
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     },
  //     {
  //       "id": "芒果鮮奶酪_82468",
  //       "title": {
  //         "translations": {
  //           "en": "芒果鮮奶酪"
  //         }
  //       },
  //       "description": {
  //         "translations": {
  //           "en": "新鮮愛文芒果搭配酪農手作鮮奶酪"
  //         }
  //       },
  //       "image_url": "https://tb-static.uber.com/prod/eats-approver/6225f617-76e4-4278-ad1e-2d5e551e01f6.jpeg",
  //       "price_info": {
  //         "price": 28000,
  //         "overrides": []
  //       },
  //       "suspension_info": {
  //         "suspension": {
  //           "suspend_until": 8640000000
  //         },
  //         "overrides": []
  //       },
  //       "tax_info": {
  //         "vat_rate_percentage": 5
  //       },
  //       "nutritional_info": {
  //         "allergens": null
  //       },
  //       "dish_info": {
  //         "classifications": {
  //           "alcoholic_items": 0,
  //           "ingredients": null,
  //           "additives": null
  //         }
  //       },
  //       "tax_label_info": {
  //         "default_value": {
  //           "labels": [
  //             "TEMP_COLD"
  //           ],
  //           "source": "MANUAL"
  //         }
  //       },
  //       "product_info": {
  //         "product_traits": [],
  //         "countries_of_origin": null
  //       },
  //       "bundled_items": null
  //     }
  //   ],
  //   "modifier_groups": [
  //     {
  //       "id": "鮮乳選擇",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "單一牧場鮮乳選擇"
  //         }
  //       },
  //       "quantity_info": {
  //         "quantity": {
  //           "max_permitted": 1
  //         },
  //         "overrides": []
  //       },
  //       "modifier_options": [
  //         {
  //           "id": "初鹿牧場",
  //           "type": "ITEM"
  //         },
  //         {
  //           "id": "主恩牧場",
  //           "type": "ITEM"
  //         },
  //         {
  //           "id": "禾香牧場",
  //           "type": "ITEM"
  //         }
  //       ]
  //     },
  //     {
  //       "id": "蜂蜜專用",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "純蜂蜜-七分以上建議"
  //         }
  //       },
  //       "quantity_info": {
  //         "quantity": {
  //           "min_permitted": 1,
  //           "max_permitted": 1
  //         },
  //         "overrides": []
  //       },
  //       "modifier_options": [
  //         {
  //           "id": "正常蜜",
  //           "type": "ITEM"
  //         },
  //         {
  //           "id": "七分蜜",
  //           "type": "ITEM"
  //         }
  //       ]
  //     },
  //     {
  //       "id": "黑糖甜度",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "黑糖甜度-新竹寶山黑糖"
  //         }
  //       },
  //       "quantity_info": {
  //         "quantity": {
  //           "min_permitted": 1,
  //           "max_permitted": 1
  //         },
  //         "overrides": []
  //       },
  //       "modifier_options": [
  //         {
  //           "id": "全糖",
  //           "type": "ITEM"
  //         }
  //       ]
  //     },
  //     {
  //       "id": "紅茶更換",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "紅茶更換"
  //         }
  //       },
  //       "quantity_info": {
  //         "quantity": {
  //           "min_permitted": 1,
  //           "max_permitted": 1
  //         },
  //         "overrides": []
  //       },
  //       "modifier_options": [
  //         {
  //           "id": "青茶",
  //           "type": "ITEM"
  //         },
  //         {
  //           "id": "烏龍茶",
  //           "type": "ITEM"
  //         }
  //       ]
  //     },
  //     {
  //       "id": "甜度選擇",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "甜度-天然蔗糖"
  //         }
  //       },
  //       "quantity_info": {
  //         "quantity": {
  //           "min_permitted": 1,
  //           "max_permitted": 1
  //         },
  //         "overrides": []
  //       },
  //       "modifier_options": [
  //         {
  //           "id": "全糖",
  //           "type": "ITEM"
  //         },
  //         {
  //           "id": "7分糖",
  //           "type": "ITEM"
  //         },
  //         {
  //           "id": "5分糖",
  //           "type": "ITEM"
  //         },
  //         {
  //           "id": "3分糖",
  //           "type": "ITEM"
  //         },
  //         {
  //           "id": "無糖",
  //           "type": "ITEM"
  //         }
  //       ]
  //     },
  //     {
  //       "id": "選擇加料",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "選擇加料"
  //         }
  //       },
  //       "quantity_info": {
  //         "quantity": {
  //           "max_permitted": 2
  //         },
  //         "overrides": []
  //       },
  //       "modifier_options": [
  //         {
  //           "id": "波霸",
  //           "type": "ITEM"
  //         },
  //         {
  //           "id": "小芋圓",
  //           "type": "ITEM"
  //         },
  //         {
  //           "id": "椰果",
  //           "type": "ITEM"
  //         },
  //         {
  //           "id": "波芋",
  //           "type": "ITEM"
  //         }
  //       ]
  //     },
  //     {
  //       "id": "飲品溫度",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "飲品溫度"
  //         }
  //       },
  //       "quantity_info": {
  //         "quantity": {
  //           "min_permitted": 1,
  //           "max_permitted": 1
  //         },
  //         "overrides": []
  //       },
  //       "modifier_options": [
  //         {
  //           "id": "多冰",
  //           "type": "ITEM"
  //         },
  //         {
  //           "id": "微冰",
  //           "type": "ITEM"
  //         },
  //         {
  //           "id": "去冰",
  //           "type": "ITEM"
  //         },
  //         {
  //           "id": "常溫",
  //           "type": "ITEM"
  //         },
  //         {
  //           "id": "溫熱",
  //           "type": "ITEM"
  //         }
  //       ]
  //     },
  //     {
  //       "id": "茶選擇",
  //       "external_data": "",
  //       "title": {
  //         "translations": {
  //           "en": "茶選擇"
  //         }
  //       },
  //       "quantity_info": {
  //         "quantity": {
  //           "min_permitted": 1,
  //           "max_permitted": 1
  //         },
  //         "overrides": []
  //       },
  //       "modifier_options": [
  //         {
  //           "id": "紅茶",
  //           "type": "ITEM"
  //         },
  //         {
  //           "id": "青茶",
  //           "type": "ITEM"
  //         },
  //         {
  //           "id": "烏龍茶",
  //           "type": "ITEM"
  //         }
  //       ]
  //     }
  //   ]
  // };
  // ubermenu2 = {};
  // ubermenu3 = {};

  selectProduct
  // showOption = false;
  // showNhideoption(prod,modilist) {
  //   if (this.showOption) {
  //     this.showOption = false;
  //     this.selectProduct = "";
  //   } else {
  //     this.showOption = true;
  //     this.selectProduct = "#" + prod;
  //   }
  // }
  showOption;
  showNhideoption(prod, modilist) {
    if (this.showOption && this.showOption[modilist]) {
      delete this.showOption[modilist];
      this.selectProduct = "";
    } else {
      if (this.showOption) { } else { this.showOption = {}; }
      this.showOption[modilist] = true;
      this.selectProduct = "#" + prod;
    }
    console.log(this.showOption);
  }

  async uberStopSelling() {
    console.log('uberStopSelling');
    if (this.shopInfo['uber']) {
      let nowTime = new Date();
      nowTime.setHours(nowTime.getHours() + 8);
      this.nowTime = nowTime.valueOf();

      // for (let i = 0; i < this.ubermenu1['categories'].length; i++) {
      //   const catelist = this.ubermenu1['categories'][i];
      //   console.log(catelist);
      // }
      // for (let i = 0; i < this.ubermenu1['modifier_groups'].length; i++) {
      //   const modif = this.ubermenu1['modifier_groups'][i];
      //   for (let i = 0; i < this.ubermenu1['items'].length; i++) {
      //     const item = this.ubermenu1['items'][i];
      //     if (item['modifier_group_ids']) {
      //       if (this.ubermenu2[item['id']]) { } else { this.ubermenu2[item['id']] = {}; }
      //       if (item['modifier_group_ids']['ids'].includes(modif['id'])) {
      //         this.ubermenu2[item['id']][modif['id']] = modif['modifier_options'];
      //       } else { }
      //     }
      //   }
      // }
      // console.log(this.ubermenu2);

      this.fetchURL('get', this.url + '/getwebhook/getMenu/' + this.shopInfo['uber'], {})
        .then(v => {
          console.log(v);
          if (this.ubermenu1) { } else { this.ubermenu1 = {}; }
          // let ubermenu = v['items'];

          this.ubermenu1 = v;// 
          this.changeRef.detectChanges();
          console.log(this.ubermenu1)

        }).catch(e => { console.log(e); })      /*     */
    } else {
      this.presentToast('uberID null');
    }
  }
  sort(prop) {
    return Object.values(prop).sort((a, b) => a['id'].localeCompare(b['id']));
  }
  async presentubermenu() {
    let nowTime = new Date();
    nowTime.setHours(nowTime.getHours() + 8);
    console.log(nowTime.toISOString());
    this.nowTime = nowTime.valueOf();
    if (this.ubermenucard) {
      this.ubermenucard = false;
    } else {
      this.ubermenucard = true;
      this.uberStopSelling();
    }
  }
  unixdatetomill(prop) {
    // console.log(prop, prop.toString().length,typeof(prop))
    return prop.toString().length <= 10 ? prop * 1000 : prop;
  }
  checkSuspedToday(prop) {
    let suspendTime = new Date(prop).toISOString();
    let today = new Date(this.nowTime).toISOString();
    return suspendTime.substring(0, 10) == today.substring(0, 10);
  }


  getModifierOptions(modifierGroupId: string) {
    const group = this.ubermenu1.modifier_groups.find(group => group.id === modifierGroupId);
    return group ? group.modifier_options : [];
  }

  getProdlist(itemid) {
    // console.log(itemid);
    const group = this.ubermenu1.items.find(group => group.id === itemid);
    return group ? group : [];
  }

  // checkOptionSuspedToday(prop) {
  //   const prop1= this.getProdlist(prop)
  //   let suspendTime = new Date(prop1).toISOString();
  //   let today = new Date(this.nowTime).toISOString();
  //   return suspendTime.substring(0, 10) == today.substring(0, 10);
  // }
  toISOString(prop: Date) {
    return new Date(prop).toISOString();
  }
  stopSellingToday(item, i) {
    this.loading.create().then((response) => {
      response.present();
      console.log(item, i);
      let nowTime = new Date();
      nowTime.setHours(nowTime.getHours() + 8);
      console.log(nowTime.toISOString(), nowTime.valueOf());
      this.nowTime = nowTime.valueOf();
      // let todayoff= new Date(new Date(new Date().getHours() + 8).setHours(23, 59, 59, 0));
      // let todayoff = new Date(new Date().setHours(23, 59, 59, 0));
      // let todayoff1= new Date(todayoff.setHours(todayoff.getHours() + 8));
      let todayoff = new Date();
      todayoff.setHours(23, 59, 59, 0);
      todayoff.setHours(todayoff.getHours() + 8);
      let todayoff1 = todayoff.valueOf();
      // console.log(new Date(todayoff1).toISOString())
      // console.log(todayoff.toISOString(), todayoff.valueOf())//, todayoff1.toISOString(), todayoff1.valueOf());
      console.log(item, i);
      // console.log(new Date(this.unixdatetomill(item.suspension_info.suspension.suspend_until)).toISOString());
      // console.log(item['suspension_info'] ,item['suspension_info']['suspension'] , this.checkSuspedToday(this.unixdatetomill(this.ubermenu[i]['suspension_info']['suspension']['suspend_until'])))
      // console.log(item['suspension_info'] && item['suspension_info']['suspension'] && this.checkSuspedToday(this.unixdatetomill(this.ubermenu[i]['suspension_info']['suspension']['suspend_until'])))
      let body = {};
      let stopSelling = false;
      // console.log(this.unixdatetomill(this.ubermenu1['items'][i]['suspension_info']['suspension']['suspend_until']),this.checkSuspedToday(this.unixdatetomill(this.ubermenu1['items'][i]['suspension_info']['suspension']['suspend_until'])))
      if (item['suspension_info'] && item['suspension_info']['suspension'] && this.checkSuspedToday(this.unixdatetomill(this.ubermenu1['items'][i]['suspension_info']['suspension']['suspend_until']))) {
        stopSelling = false;
        body = {
          "suspension_info": {
            "suspension": {
            }
          }
        };
      } else {
        stopSelling = true;
        console.log('else');
        body = {
          "suspension_info": {
            "suspension": {
              "suspend_until": todayoff1
            }
          }
        };
      }
      this.fetchURL('post', this.url + '/getwebhook/updateMenu/' + this.shopInfo['uber'] + '/' + item['id'], body)
        .then(v => {
          // this.uberStopSelling();
          if (stopSelling) {
            if (this.ubermenu1['items'][i]['suspension_info']) { } else { this.ubermenu1['items'][i]['suspension_info'] = {}; }
            if (this.ubermenu1['items'][i]['suspension_info']['suspension']) { } else { this.ubermenu1['items'][i]['suspension_info']['suspension'] = {}; }
            if (this.ubermenu1['items'][i]['suspension_info']['suspension']['suspend_until']) { } else { this.ubermenu1['items'][i]['suspension_info']['suspension']['suspend_until'] = {}; }
            this.ubermenu1['items'][i]['suspension_info']['suspension']['suspend_until'] = todayoff1;
            this.loading.dismiss().then(res => { this.presentToast('本日售完') }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
          } else {
            this.ubermenu1['items'][i]['suspension_info'] = {};
            this.loading.dismiss().then(res => { this.presentToast('開賣') }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
          }
          console.log(this.ubermenu1['items']);
          this.changeRef.detectChanges();
        }).catch(e => {
          console.log(e);
          this.loading.dismiss().then(res => { this.presentToast('關閉或重新嘗試') }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
        })
    });
  }
  stopSellingFromNow(item, i) { //8640000000
    this.loading.create().then((response) => {
      response.present();
      let body = {};
      let stopSelling = false;
      if (item['suspension_info'] && item['suspension_info']['suspension'] && !(this.checkSuspedToday(this.unixdatetomill(item.suspension_info.suspension.suspend_until))) && this.unixdatetomill(this.ubermenu1['items'][i]['suspension_info']['suspension']['suspend_until']) >= this.nowTime) {
        stopSelling = false;
        body = {
          "suspension_info": {
            "suspension": {
            }
          }
        };
      } else {
        stopSelling = true;
        body = {
          "suspension_info": {
            "suspension": {
              "suspend_until": 8640000000
            }
          }
        };
      }
      this.fetchURL('post', this.url + '/getwebhook/updateMenu/' + this.shopInfo['uber'] + '/' + item['id'], body)
        .then(v => {
          // this.uberStopSelling();
          if (stopSelling) {
            if (this.ubermenu1['items'][i]['suspension_info']) { } else { this.ubermenu1['items'][i]['suspension_info'] = {}; }
            if (this.ubermenu1['items'][i]['suspension_info']['suspension']) { } else { this.ubermenu1['items'][i]['suspension_info']['suspension'] = {}; }
            if (this.ubermenu1['items'][i]['suspension_info']['suspension']['suspend_until']) { } else { this.ubermenu1['items'][i]['suspension_info']['suspension']['suspend_until'] = {}; }
            this.ubermenu1['items'][i]['suspension_info']['suspension']['suspend_until'] = 8640000000;
            this.loading.dismiss().then(res => { this.presentToast('已永久售完') }).catch(e => { this.presentToast('網路不穩請重新嘗試') })

          } else {
            this.ubermenu1['items'][i]['suspension_info'] = {};
            this.loading.dismiss().then(res => { this.presentToast('開賣') }).catch(e => { this.presentToast('網路不穩請重新嘗試') })

          }
          console.log(this.ubermenu1['items']);
          this.changeRef.detectChanges();
        }).catch(e => {
          console.log(e);
          this.loading.dismiss().then(res => { this.presentToast('關閉或重新嘗試') }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
        })
    });
  }
  editUtype;

  editUnameprice
  editUmodifier
  editUprice_info
  editUquantity_info
  oldUI;
  editU(type) {
    if (type == 'editUnameprice') {
      if (this.editUnameprice) {
        this.editUnameprice = false;
        if (this.oldUI == this.editUberItem) {
          this.presentToast('未更動');
        } else {
          this.fetchURL('post', this.url + '/getwebhook/uploadMenu/' + this.shopInfo['uber'] + '/' + type, this.editUberItem)
            .then(v => {
              console.log(v);
              this.presentToast('已儲存');
            }).catch(e => { console.log(e); });
        }
      } else {
        console.log(this.editUberItem);
        this.oldUI = this.editUberItem;
        this.editUnameprice = true;
        if (this.editUmodifier && this.editUprice_info && this.editUquantity_info) { }
      }
    } else if (type == 'editUmodifier') {
      if (this.editUmodifier) {
        this.editUmodifier = false;
        if (this.oldUI == this.editUberItem) {
          this.presentToast('未更動');
        } else {
          this.fetchURL('post', this.url + '/getwebhook/uploadMenu/' + this.shopInfo['uber'] + '/' + type, this.editUberItem)
            .then(v => {
              console.log(v);
              this.presentToast('已儲存');
            }).catch(e => { console.log(e); });
        }
      } else {
        this.oldUI = this.editUberItem;
        this.editUmodifier = true;
      }
    } else if (type == 'editUprice_info') {
      if (this.editUprice_info) {
        this.editUprice_info = false;
        if (this.oldUI == this.editUberItem) {
          this.presentToast('未更動');
        } else {
          this.fetchURL('post', this.url + '/getwebhook/uploadMenu/' + this.shopInfo['uber'] + '/' + type, this.editUberItem)
            .then(v => {
              console.log(v);
              this.presentToast('已儲存');
            }).catch(e => { console.log(e); });
        }
      } else {
        this.oldUI = this.editUberItem;
        this.editUprice_info = true;
      }
    } else if (type == 'editUquantity_info') {
      if (this.editUquantity_info) {
        this.editUquantity_info = false;
        if (this.oldUI == this.editUberItem) {
          this.presentToast('未更動');
        } else {
          this.fetchURL('post', this.url + '/getwebhook/uploadMenu/' + this.shopInfo['uber'] + '/' + type, this.editUberItem)
            .then(v => {
              console.log(v);
              this.presentToast('已儲存');
            }).catch(e => { console.log(e); });
        }
      } else {
        this.oldUI = this.editUberItem;
        this.editUquantity_info = true;
      }
    } else {

    }

  }

  uploadUberMenu() {
    // let item_id = '四季豆';
    //   let menuData = {
    //     "id": "四季豆",
    //     "external_data": "",
    //     "title": {
    //         "translations": {
    //             "en": "海帶"
    //         }
    //     },
    //     "description": {
    //         "translations": {
    //             "en": ""
    //         }
    //     },
    //     "price_info": {
    //         "price": 2800,
    //         "overrides": [
    //             {
    //                 "context_type": "MODIFIER_GROUP",
    //                 "context_value": "小菜",
    //                 "price": 3000
    //             },
    //             {
    //                 "context_type": "MODIFIER_GROUP",
    //                 "context_value": "備選小菜（請勿與套餐小菜重覆）",
    //                 "price": 0
    //             },
    //             {
    //                 "context_type": "MODIFIER_GROUP",
    //                 "context_value": "套餐小菜(3菜)",
    //                 "price": 0
    //             },
    //             {
    //                 "context_type": "MODIFIER_GROUP",
    //                 "context_value": "套餐小菜(7菜)",
    //                 "price": 0
    //             },
    //             {
    //                 "context_type": "MODIFIER_GROUP",
    //                 "context_value": "套餐小菜(2菜)",
    //                 "price": 0
    //             }
    //         ]
    //     },
    //     "quantity_info": {
    //         "quantity": {},
    //         "overrides": [
    //             {
    //                 "context_type": "MODIFIER_GROUP",
    //                 "context_value": "小菜",
    //                 "quantity": {
    //                     "max_permitted": 100
    //                 }
    //             },
    //             {
    //                 "context_type": "MODIFIER_GROUP",
    //                 "context_value": "備選小菜（請勿與套餐小菜重覆）",
    //                 "quantity": {
    //                     "max_permitted": 1
    //                 }
    //             },
    //             {
    //                 "context_type": "MODIFIER_GROUP",
    //                 "context_value": "套餐小菜(3菜)",
    //                 "quantity": {
    //                     "max_permitted": 2
    //                 }
    //             },
    //             {
    //                 "context_type": "MODIFIER_GROUP",
    //                 "context_value": "套餐小菜(7菜)",
    //                 "quantity": {
    //                     "max_permitted": 2
    //                 }
    //             },
    //             {
    //                 "context_type": "MODIFIER_GROUP",
    //                 "context_value": "套餐小菜(2菜)",
    //                 "quantity": {
    //                     "max_permitted": 2
    //                 }
    //             }
    //         ]
    //     },
    //     "suspension_info": {
    //         "suspension": {
    //             "suspend_until": 8640000000
    //         },
    //         "overrides": []
    //     },
    //     "tax_info": {},
    //     "nutritional_info": {
    //         "allergens": null
    //     },
    //     "dish_info": {
    //         "classifications": {
    //             "alcoholic_items": 0,
    //             "ingredients": null,
    //             "additives": null
    //         }
    //     },
    //     "product_info": {
    //         "product_traits": [],
    //         "countries_of_origin": null
    //     },
    //     "bundled_items": null
    // };
    this.fetchURL('post', this.url + '/getwebhook/uploadMenu/' + this.shopInfo['uber'], {})
      .then(v => { console.log('success') }).catch(e => {
        console.log(e);
      });
  }
  editUberItem;
  // {
  //   "id": "豬耳朵絲",
  //   "external_data": "",
  //   "title": {
  //     "translations": {
  //       "en": "豬耳朵絲"
  //     }
  //   },
  //   "description": {
  //     "translations": {
  //       "en": ""
  //     }
  //   },
  //   "image_url": "",
  //   "price_info": {
  //     "price": 2800,
  //     "overrides": [
  //       {
  //         "context_type": "MODIFIER_GROUP",
  //         "context_value": "小菜",
  //         "price": 3000
  //       },
  //       {
  //         "context_type": "MODIFIER_GROUP",
  //         "context_value": "備選小菜（請勿與套餐小菜重覆）",
  //         "price": 0
  //       },
  //       {
  //         "context_type": "MODIFIER_GROUP",
  //         "context_value": "套餐小菜(3菜)",
  //         "price": 0
  //       },
  //       {
  //         "context_type": "MODIFIER_GROUP",
  //         "context_value": "套餐小菜(7菜)",
  //         "price": 0
  //       },
  //       {
  //         "context_type": "MODIFIER_GROUP",
  //         "context_value": "套餐小菜(2菜)",
  //         "price": 0
  //       }
  //     ]
  //   },
  //   "quantity_info": {
  //     "quantity": {},
  //     "overrides": [
  //       {
  //         "context_type": "MODIFIER_GROUP",
  //         "context_value": "小菜",
  //         "quantity": {
  //           "max_permitted": 100
  //         }
  //       },
  //       {
  //         "context_type": "MODIFIER_GROUP",
  //         "context_value": "備選小菜（請勿與套餐小菜重覆）",
  //         "quantity": {
  //           "max_permitted": 1
  //         }
  //       },
  //       {
  //         "context_type": "MODIFIER_GROUP",
  //         "context_value": "套餐小菜(3菜)",
  //         "quantity": {
  //           "max_permitted": 2
  //         }
  //       },
  //       {
  //         "context_type": "MODIFIER_GROUP",
  //         "context_value": "套餐小菜(7菜)",
  //         "quantity": {
  //           "max_permitted": 2
  //         }
  //       },
  //       {
  //         "context_type": "MODIFIER_GROUP",
  //         "context_value": "套餐小菜(2菜)",
  //         "quantity": {
  //           "max_permitted": 2
  //         }
  //       }
  //     ]
  //   },
  //   "suspension_info": {
  //     "suspension": {
  //       "suspend_until": 1724961600
  //     },
  //     "overrides": []
  //   },
  //   "tax_info": {},
  //   "nutritional_info": {
  //     "allergens": null
  //   },
  //   "dish_info": {
  //     "classifications": {
  //       "alcoholic_items": 0,
  //       "ingredients": null,
  //       "additives": null
  //     }
  //   },
  //   "product_info": {
  //     "product_traits": [],
  //     "countries_of_origin": null
  //   },
  //   "bundled_items": null
  // };
  //   editUberItem=
  // {
  //     "id": "單點小菜_36049",
  //     "title": {
  //         "translations": {
  //             "en": "①單點小菜(最少需二份小菜））"
  //         }
  //     },
  //     "description": {
  //         "translations": {
  //             "en": ""
  //         }
  //     },
  //     "price_info": {
  //         "price": 6000,
  //         "overrides": []
  //     },
  //     "suspension_info": {
  //         "overrides": []
  //     },
  //     "modifier_group_ids": {
  //         "ids": [
  //             "套餐小菜(2菜)",
  //             "小菜",
  //             "筍片份量選擇",
  //             "蔥份量選擇",
  //             "蒜份量選擇",
  //             "辣度選擇",
  //             "胡椒份量選擇",
  //             "檸檬份量選擇",
  //             "竹籤",
  //             "天氣炎熱，未即時食用請冷藏",
  //             "備選小菜（請勿與套餐小菜重覆）"
  //         ],
  //         "overrides": []
  //     },
  //     "tax_info": {
  //         "vat_rate_percentage": 5
  //     },
  //     "nutritional_info": {
  //         "allergens": null
  //     },
  //     "dish_info": {
  //         "classifications": {
  //             "alcoholic_items": 0,
  //             "ingredients": null,
  //             "additives": null
  //         }
  //     },
  //     "product_info": {
  //         "product_traits": [],
  //         "countries_of_origin": null
  //     },
  //     "bundled_items": null
  // };
  editUberMenu(listitem) {
    console.log(listitem);
    if (this.editUberItem) {
      this.editUberItem = undefined;
      this.selectProduct = "";
    } else {
      this.editUberItem = listitem;
      this.selectProduct = "#" + listitem['title']['translations']['en'];
    }
  }
  toTWD(prop) {
    return prop ? prop.toString().slice(0, -2) : '0';
  }
  checkUberList(prop) {
    return Boolean(prop) ? "否" : "是";
  }
  transla(option_id) {
    return this.getProdlist(option_id)['title']['translations']['en'];
    // this.ubermenu1['items']
  }
  async onEnter(): Promise<void> {
    console.log('onEnter');
    this.platform.ready().then(() => {
      // alert('this.platform= '+ this.platform.platforms());
      // if (this.platform.is('ios' || 'ipad' || 'iphone')) {
      //   alert("this.platform.is('ios'||'ipad'||'iphone')"+ this.platform.is('ios' || 'ipad' || 'iphone'))
      // } else {
      //   alert("this.platform.is('ios'||'ipad'||'iphone')"+ this.platform.is('ios' || 'ipad' || 'iphone'))
      // }
      this.navStorage.getItem('shopInfo').then(
        data => {
          this.storeId = data['nowUser'];
          this.status = data['status'];
          this.identity = data['identity'];
          this.lastPage = data['lastPage'];
          this.className = data['className'];
          console.log('lastPage', this.lastPage);
          if (this.lastPage == 'login' || this.lastPage == 'register' || this.lastPage == 'addNewSpec' || this.lastPage == 'editSpec') {
            this.DB_menuList = {};
            this.grid_menu = {};
            this.menuList = {};
            this.menuClass = {};
            this.specifyList = {};
            this.speClassList = {}
            this.prod_speClass = {};
            this.prod_specify = {};
            // this.picture = {};
            this.changeRef.detectChanges();
            this.getDB_menu();
            this.getCart();
            this.getShopInfo();
          } else {
            this.getDB_menu();
            this.getCart();
            this.getShopInfo();
          }
          //if (data['lastPage'] == 'addNewSpec' || data['lastPage'] == 'login' || data['lastPage'] == 'register') {
          //this.presentLoading(1500).then(() => {
          //});
          //console.log(data);
        }, error => {//e6f7c061-36d8-5f66-920c-5cd43dc25f79
       /* this.storeId = 'x01f5l4t';//'hi4n5qgb'//'faf3zmd8';'store111';//'x01f5l4t';
          // this.addToCart = true;
          // this.className = '大湖直送';
          // this.prodName = '香水草莓';
          // this.className = '鮮奶茶';
          this.getDB_menu();
          this.getCart();
          this.getShopInfo().then(() => { });

          // console.log(new Date(1730664000000).toISOString())
          //                           */  this.presentToast('網路不穩，請嘗試重開/刷新'); this.router.navigateByUrl('/login'); console.log(error);
        });
    });
  }


  async getDB_menu() {
    // this.navStorage.getItem('menu').then(
    //   data => {
    //     console.log(data['menuTime']);
    //     data['menuTime'] = moment().format('YYYY-MM-DDTHH:mm:ss');
    //     this.fetchURL('get', this.url + '/shopInfo/checkupdate/' + this.storeId, {}).then(res => {
    //       console.log(res[0]['updateMenu'], data['menuTime']);
    //       if (data['menuTime']) {
    //         console.log('>', Boolean(res[0]['updateMenu'] > data['menuTime']))
    //         console.log('<', Boolean(res[0]['updateMenu'] < data['menuTime']))
    //         console.log('==', Boolean(res[0]['updateMenu'] == data['menuTime']))
    //         if (res[0]['updateMenu'] > data['menuTime']) {
    //           this.DB_menuList = {};
    //           this.speClassList = {}; this.prod_specify = {}; this.prod_speClass = {}; this.specifyList = {};
    //           this.changeRef.detectChanges();
    //           this.getDB_menu();
    //           this.getCart();
    //         } else {
    //           this.navStorage.getItem('menu').then(menu => {
    //             this.DB_menuList = menu['DB_menuList'];
    //             this.grid_menu = menu['grid_menu'];
    //             this.menuList = menu['menuList'];
    //             this.menuClass = menu['menuClass'];
    //             this.specifyList = menu['specifyList'];
    //             this.speClassList = menu['speClassList'];
    //             this.prod_speClass = menu['prod_speClass'];
    //             this.prod_specify = menu['prod_specify'];
    //           });
    //         }
    //       } else {
    //         this.DB_menuList = {};
    //         this.grid_menu = {};
    //         this.menuList = {};
    //         this.menuClass = {};
    //         this.specifyList = {};
    //         this.speClassList = {}
    //         this.prod_speClass = {};
    //         this.prod_specify = {};
    //         // this.picture = {};
    //         this.changeRef.detectChanges();
    //         this.getDB_menu();
    //         this.getCart();
    //       }
    //     })
    //   }, error => {
    //     let data = {};
    //     data['menuTime'] = moment().format('YYYY-MM-DDTHH:mm:ss')
    //     this.fetchURL('get', this.url + '/shopInfo/checkupdate/' + this.storeId, {}).then(res => {
    //       console.log(res[0]['updateMenu'], data['menuTime']);
    //       if (data['menuTime']) {
    //         console.log('>', Boolean(res[0]['updateMenu'] > data['menuTime']))
    //         console.log('<', Boolean(res[0]['updateMenu'] < data['menuTime']))
    //         console.log('==', Boolean(res[0]['updateMenu'] == data['menuTime']))
    //         if (res[0]['updateMenu'] > data['menuTime']) {
    //           this.DB_menuList = {};
    //           this.speClassList = {}; this.prod_specify = {}; this.prod_speClass = {}; this.specifyList = {};
    //           this.changeRef.detectChanges();
    //           this.getDB_menu();
    //           this.getCart();
    //         } else {
    //           this.navStorage.getItem('menu').then(menu => {
    //             this.DB_menuList = menu['DB_menuList'];
    //             this.grid_menu = menu['grid_menu'];
    //             this.menuList = menu['menuList'];
    //             this.menuClass = menu['menuClass'];
    //             this.specifyList = menu['specifyList'];
    //             this.speClassList = menu['speClassList'];
    //             this.prod_speClass = menu['prod_speClass'];
    //             this.prod_specify = menu['prod_specify'];
    //           });
    //         }
    //       } else {
    //         this.DB_menuList = {};
    //         this.grid_menu = {};
    //         this.menuList = {};
    //         this.menuClass = {};
    //         this.specifyList = {};
    //         this.speClassList = {}
    //         this.prod_speClass = {};
    //         this.prod_specify = {};
    //         // this.picture = {};
    //         this.changeRef.detectChanges();
    //         this.getDB_menu();
    //         this.getCart();
    //       }
    //     })
    //   });
    this.DB_menuList = {};
    this.speClassList = {}; this.prod_specify = {}; this.prod_speClass = {}; this.specifyList = {};
    this.picture = {};
    await this.loading.create({ message: '取得菜單中...' }).then(async (response) => {
      response.present();
      await this.fetchURL('get', this.url + '/menuClass/' + this.storeId, {})
        .then(res => {
          // console.log(res); console.log(this.DB_menuList);
          this.orderByTime(res).forEach(item => { this.menuClass[item['className']] = item; });
          this.fetchURL('get', this.url + '/menuList/showMenu/' + this.storeId, {})
            .then(data => {
              this.DB_menuList = data;
              for (let prod of this.DB_menuList) {//this.wait(prod, className); // wait(prod, className) {    if (prod['className'] == className) {      this.menuList[prod['prodName']] = prod;    }    this.getProdDetail(prod['prodName']); }
                if (this.grid_menu[prod['className']]) { } else { this.grid_menu[prod['className']] = {}; }
                this.grid_menu[prod['className']][prod['prodName']] = prod;
                this.menuList[prod['prodName']] = prod;
              }
              if (this.className) { } else {
                this.className = this.orderByTime(res)[0]['className'];
              }
              this.showList(this.className).then(v => {
                this.loading.dismiss();//.then(() => { this.presentToast('圖片載入失敗，請重新整理') });//.then(res => { console.log(res); })
                this.changeRef.detectChanges();
                console.log('showList');
              });
              this.copymenu();
              // this.copyclass();
            }).catch(e => {
              this.loading.dismiss().then(() => { this.presentToast('請新增菜品，或更換網路後重新嘗試') });
              // this.presentToast('網路不穩請重新嘗試'); //});//.then(res => { console.log(res); })
            });
          //}).then(async () => {

        }).catch(e => {
          this.loading.dismiss().catch(() => { this.presentToast('網路不穩，請更換網路 或刷新重新嘗試') });//.then(res => { console.log(res); })
        });
    });
    await this.getPic().then(() => { });
  }

  getPic() {
    return new Promise<void>((resolve, reject) => {
      // console.log('Before_picture', JSON.stringify(this.picture))
      this.fetchURL('get', this.url + '/menuList/checkstorePic/' + this.storeId, {})
        .then(data => {//console.log(data); // console.log('picture', Object.keys(this.picture))
          this.toastController.create({
            position: 'bottom',
            message: '正在載入圖片....',
            cssClass: 'toastBlack_sm'
          }).then((toast) => {
            toast.present();
            // this.waitFor('prodId', this.picture, data).then(res => {//console.log(res);
            //   if (res['readyDelete']) {
            //     for (const key in res['readyDelete']) {
            //       const idList = res['readyDelete'][key];//console.log('readyDelete', key, res['readyDelete'][key])
            //       delete this.picture[idList];// = null;
            //       this.changeRef.detectChanges();
            //     }
            //   }
            //   if (res['readyInsert']) {
            //     for (const key in res['readyInsert']) {
            //       const idList = res['readyInsert'][key];//console.log('readyInsert', key, res['readyInsert'][key])//console.log(idList);
            for (const key in data) {
              const idList = data[key]['prodId'];
              // console.log(idList)
              this.fetchURL('get', this.url + '/menuList/foundOnePic/' + this.storeId + '/' + idList, {})
                .then(async data => {
                  this.picture[idList] = data[0]['picture'];
                  this.changeRef.detectChanges();
                  // console.log(data);
                }).catch(e => { });
              // }
            }
            // console.log(this.picture);
            resolve();
            // });
            toast.dismiss().then(() => console.log('getPic_then_toast.dismiss'));
          });
        }).catch(e => {
          //console.log(JSON.stringify(e));
          reject();
        });
    });
  }

  copymenu() {
    // console.log(this.DB_menuList);
    Object.values(this.DB_menuList).forEach((v, i, a) => {
      // console.log(v);
      // this.fetchURL('patch', this.url + '/menuList/m5eiwgib/'+v["prodName"], {  //post', this.url + '/menuList', {
      //   // 'prodName': v['prodName'],
      //   // 'slot': v['slot'],
      //   // 'className': v['className'],
      //   // 'descript': v['descript'],
      //   // 'updateField': 1,
      // 'minPrice':v['minPrice'],
      //   'storeId': "m5eiwgib"
      // })
    });
  }
  copyclass() {
    console.log(this.menuClass);
    Object.values(this.menuClass).forEach((v, i, a) => {
      console.log(v);
      // this.fetchURL('post', this.url + '/menuClass', {
      //   'storeId': "m5eiwgib",
      //   'className': v['className'],
      //   'slot': v['slot']
      // })
    });
  }

  waitFor(prop: string, DB, phone: object) {
    return new Promise<object>((resolve, reject) => {
      let DB_bag = Object.keys(DB);//Object.values(DB);
      let bag = Object.values(phone);
      let bagList = [];
      let dbList = [];
      for (const key in bag) {
        const item = bag[key];// console.log(item, typeof (item[prop]))
        bagList.push(item[prop]);
      }
      for (let i = 0; i < DB_bag.length; i++) {
        const item = DB_bag[i];//console.log(item, typeof (item))
        dbList.push(parseInt(item));
      }
      // console.log('bagList', bagList, typeof (bagList));
      // console.log('dbList', dbList, typeof (dbList));
      let readyDelete = dbList.filter(function (val) {//console.log(val, bagList.indexOf(val), typeof (val))
        return bagList.indexOf(val) == -1;
      });
      // console.log('readyDelete', readyDelete);
      let readyInsert = bagList.filter(function (val) {//console.log(val, dbList.indexOf(val), typeof (val))
        return dbList.indexOf(val) == -1;
      });
      // console.log('readyInsert', readyInsert);
      resolve({ readyInsert, readyDelete })
    });
  }
  checkClass(className) {
    this.className = className;
    console.log(className);
  }
  async showList(className) {
    return new Promise<object | void>(async (resolve, reject) => {
      //console.log('showList_' + className);
      this.className = className;
      this.getProdDetail();
      //console.log(this.grid_menu[className]);
      //console.log(this.picture);
      resolve();
    });
  }

  blobToBase64(blob) {
    return new Promise((resolve, _) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.readAsDataURL(blob)
    });
  }
  getCart() {
    return new Promise<void>((resolve, reject) => {
      //console.log('getCart_', this.orderkey);
      var path = this.url + '/cart/count/' + this.storeId;
      this.fetchURL('get', path, {})
        .then(async res => {
          var data = res[0];
          if (data['count(*)'] == 0) {
            this.cart = undefined;
            this.cart_itemId = {};
            this.cartTotal = 0;
            this.orderkey = await this.checkOrderkey().then(orderkey => {
              return orderkey;
            }).catch(orderkey => {
              return orderkey;
            });
            this.getShopInfo().then(data => { });
            //console.log('orderkey', this.orderkey);
            resolve();
          } else {
            var path = this.url + '/cart/' + this.storeId;
            this.fetchURL('get', path, {})
              .then(res => {
                var data = res[0];
                if (data['storeId'] == this.storeId) {
                  this.orderkey = data['orderkey'];
                  if (data['shopName']) { this.shopName = data['shopName']; } else {
                    this.getShopInfo().then(data => { });
                  }
                  if (data['mealStyle']) { this.mealStyle = data['mealStyle']; } else {
                    this.mealStyle = '自取';
                  } this.cart = data;
                  //console.log('cart', this.cart);
                  this.getItemList();
                  resolve();
                } else {
                  this.presentToast('你已選擇不同餐廳，購物車將被清空');
                  this.clearDB(data['storeId'], data['orderkey'])
                  this.cart = undefined;
                  this.cart_itemId = undefined;
                  this.cartTotal = 0;
                  resolve();
                }
              }).catch(e => { console.log('httpClient_error', e); });
          }
        }).catch(e => { console.log('httpClient_error', e); });
    });
  }
  clearDB(storeId, orderkey) {
    var path = this.url + '/itemList/order/' + storeId + '/' + orderkey;
    this.fetchURL('delete', path, {})
      .then(data => {
        this.fetchURL('delete', this.url + '/cart/' + storeId + '/' + orderkey, {})
          .then(res => {
            this.cartTotal = 0;
            this.cart_itemId = [];
            this.changeRef.detectChanges();
            this.getCart();
          }).catch(e => { });
      }).catch(e => { });
  }
  getItemList() {
    var path = this.url + '/itemList/order/' + this.storeId + '/' + this.orderkey;
    this.fetchURL('get', path, {})
      .then(data => {
        this.cart_itemId = {};
        for (const key in data) {
          const item = data[key];
          if (this.storeId == item['storeId']) {
            this.cart_itemId[item['itemKey']] = item;
          }
        }
        this.sumUpTotal();
        console.log(this.cart_itemId, this.cartTotal);
      }).catch(e => { console.log('httpClient_error', e); });
  }

  get_specifyList() {
    return new Promise<void>((resolve, reject) => {
      // if (Object.values(this.specifyList).length == 0) { } else { resolve(); }
      this.fetchURL('get', this.url + '/specifyList/' + this.storeId, {})
        .then(data => {
          //0: {specName: "a1", createTime: "2021-04-20T06:45:17.000Z", price: 100, stopSelling: 0}
          //1: {specName: "a2", createTime: "2021-04-20T06:45:17.000Z", price: 200, stopSelling: 0}
          for (const key in data) {
            const spec = data[key];
            this.specifyList[spec['specName']] = spec;
          }
          resolve();
          //console.log('specifyList', this.specifyList);
        }).catch(e => {
          resolve();
          console.log('httpClient_error', e);
        });
    });
  }
  get_speClassList() {
    return new Promise<void>((resolve, reject) => {
      this.fetchURL('get', this.url + '/speClassList/' + this.storeId, {})//this.fetchURL('get', this.url + '/speClassList/' + this.storeId + '/' + prodName, {})
        .then(data => {//0: {speClass: "aa11", specType: "選填", createTime: "2021-04-20T07:08:08.000Z"}
          for (const key in data) {
            const spec = data[key];
            if (this.speClassList[spec['prodName']]) { } else { this.speClassList[spec['prodName']] = {}; }
            this.speClassList[spec['prodName']][spec['speClass']] = spec;
          }
          resolve();//console.log('speClassList', this.speClassList);
        }).catch(e => {
          resolve();
          this.speClassList = false;
          console.log('httpClient_error', e);
        });
    });
  }

  get_prod_speClass() {//console.log('get_prod_speClass');
    return new Promise<object | void>((resolve, reject) => {
      this.fetchURL('get', this.url + '/prod_speClass/' + this.storeId, {})//this.fetchURL('get', this.url + '/prod_speClass/' + this.storeId + '/' + prodName, {})
        .then(res => {    // console.log(res);     //0: {specName: "a1", speClass: "aa11"}
          //var prod_speClass = {};
          for (const key in res) {
            const item = res[key];
            //console.log(item); console.log(item['specName']); console.log(this.specifyList);// console.log(this.specifyList[item['specName']]);
            if (this.specifyList.hasOwnProperty(item['specName'])) {
              item['createTime'] = this.specifyList[item['specName']]['createTime'];
              item['slot'] = this.specifyList[item['specName']]['slot'];
              if (this.prod_speClass[item['prodName']]) { } else { this.prod_speClass[item['prodName']] = {}; }
              if (this.prod_speClass[item['prodName']][item['speClass']]) { } else { this.prod_speClass[item['prodName']][item['speClass']] = {}; }
              if (this.prod_speClass[item['prodName']][item['speClass']][item['specName']]) { } else { this.prod_speClass[item['prodName']][item['speClass']][item['specName']] = {}; }
              this.prod_speClass[item['prodName']][item['speClass']][item['specName']] = item;
            } else {
              //   this.fetchURL('delete', this.url + '/prod_speClass/' + this.storeId + '/' + item['specName'], {})
              //     .then(e => { });
            }
            //this.prod_speClass[item['prodName']][item['speClass']][item['specName']]['createTime'] = this.specifyList[item['specName']]['createTime'];
            //this.prod_speClass[item['prodName']][item['prodName']] = prod_speClass;
            // console.log('prod_speClass', this.prod_speClass);
          }//this.prod_speClass[prodName] = prod_speClass;
          resolve(res);
        }).catch(e => {
          this.prod_speClass = false;
          resolve();
          console.log('httpClient_error', e);
        });
    });
  }
  get_prod_specify() {
    return new Promise<object | void>((resolve, reject) => {
      this.fetchURL('get', this.url + '/prod_specify/' + this.storeId, {})//this.fetchURL('get', this.url + '/prod_specify/' + this.storeId + '/' + prodName, {})
        .then(res => {
          Object.values(res).forEach(spec => {
            if (this.prod_specify[spec['prodName']]) { } else { this.prod_specify[spec['prodName']] = {}; }
            this.prod_specify[spec['prodName']][spec['specName']] = spec;
          });
          // var prod_specify = {};
          // for (const key in res) {
          //   const spec = res[key];
          //   prod_specify[spec['specName']] = spec;
          // }
          // this.prod_specify[prodName] = prod_specify;
          resolve();
        }).catch(e => { console.log(e) });
    });
  }
  getProdDetail() {
    //console.log('getProdDetail');
    this.get_specifyList().then(async (specify) => {
      await Promise.all([this.get_speClassList(), this.get_prod_speClass(), this.get_prod_specify()])
        .then(([speClass, prodClass, prodSpec]) => {
          this.changeRef.detectChanges();
          let menu = {};
          menu['menuTime'] = moment().format('YYYY-MM-DDTHH:mm:ss');
          menu['DB_menuList'] = this.DB_menuList;
          menu['grid_menu'] = this.grid_menu;
          menu['menuList'] = this.menuList;
          menu['menuClass'] = this.menuClass;
          menu['specifyList'] = this.specifyList;
          menu['speClassList'] = this.speClassList;
          menu['prod_speClass'] = this.prod_speClass;
          menu['prod_specify'] = this.prod_specify;
          this.navStorage.setItem('menu', menu).then(() => {
            // this.navStorage.getItem('menu').then(data => { console.log(data) })
          });
          // console.log('then__', specify, speClass, prodClass, prodSpec);
          // this.copyspec();
        }).catch(e => {
          this.changeRef.detectChanges();
        });
    });
    //console.log('done');
  }
  copyspec() {
    // this.copyspecify();
    // this.copyspeclass();
    // this.copyprodSpec();
    // this.copyprodClass();
  }
  copyspecify() {
    // console.log(this.specifyList);
    Object.values(this.specifyList).forEach((v, i, a) => {
      // console.log(v);
      // console.log('specName', v['specName']);
      // console.log('stopSelling', v['stopSelling']);
      // console.log('slot', v['slot']);
      // console.log('price', v['price']);
      var createTime = moment().format('YYYY-MM-DDTHH:mm:ss');
      // this.fetchURL('post', this.url + '/specifyList', {
      //   'specName': v['specName'],
      //   'stopSelling': v['stopSelling'],
      //   'slot': v['slot'],
      //   'price': v['price'],
      //   'storeId': "m5eiwgib"
      // })
    });
  }
  copyspeclass() {
    // console.log(this.speClassList);
    Object.values(this.speClassList).forEach((prodl, i, a) => {
      Object.values(prodl).forEach((v, i, a) => {
        console.log(v);
        // console.log('prodName', v['prodName']);
        // console.log('speClass', v['speClass']);
        // console.log('specQuan', v['specQuan']);
        // console.log('specType', v['specType']);
        var createTime = moment().format('YYYY-MM-DDTHH:mm:ss');
        // this.fetchURL('post', this.url + '/speClassList', {
        //   'prodName': v['prodName'],
        //   'slot': v['slot'],
        //   'specQuan': v['specQuan'],
        //   'specType': v['specType'],
        //   'speClass': v['speClass'],
        //   'createTime': createTime,
        //   //   'specName': v['specName'],
        //   // 'stopSelling': v['stopSelling'],
        //   // 'price': v['price'],
        //   'storeId': "m5eiwgib"
        // })
      });
    });
  }
  copyprodClass() {
    // console.log(this.prod_speClass);
    Object.values(this.prod_speClass).forEach((prodl, i, a) => {
      Object.values(prodl).forEach((spe, i, a) => {
        Object.values(spe).forEach((v, i, a) => {
          // console.log(v);
          // console.log('specName', v['specName']);
          // console.log('prodName', v['prodName']);
          // console.log('slot', v['slot']);
          // console.log('speClass', v['speClass']);
          var createTime = moment().format('YYYY-MM-DDTHH:mm:ss');
          // this.fetchURL('post', this.url + '/prod_speClass', {
          //   'prodName': v['prodName'],
          //   'slot': v['slot'],
          //   'speClass': v['speClass'],
          //   'specName': v['specName'],
          //   'storeId': "m5eiwgib"
          // })
        });
      });
    });
  }
  copyprodSpec() {
    // console.log(this.prod_specify);
    Object.values(this.prod_specify).forEach((prodl, i, a) => {
      Object.values(prodl).forEach((v, i, a) => {
        // console.log(v);
        // console.log('specName', v['specName']);
        // console.log('prodName', v['prodName']);
        // console.log('stopSelling', v['stopSelling']);
        // console.log('price', v['price']);
        var createTime = moment().format('YYYY-MM-DDTHH:mm:ss');
        // this.fetchURL('post', this.url + '/prod_specify', {
        //   'prodName': v['prodName'],
        //   // 'createTime': createTime,
        //   'specName': v['specName'],
        //   'stopSelling': v['stopSelling'],
        //   'price': v['price'],
        //   'storeId': "m5eiwgib"
        // })
      });
    });
  }


  presentAddToCart(item) {//console.log('presentAddToCart', item);
    if (this.cartCard) {
      this.cartCard = false;
    } else {
      this.required = false;
      if (item) {
        this.className = item['className'];
        this.prodName = item['prodName'];
        var hasSpeClass = Boolean(this.prod_speClass[item['prodName']]);
        var checkPrice = Object.values(this.prod_specify[item['prodName']]).length;
        //console.log('prod_speClass', Object.values(this.prod_speClass[item['prodName']]).length, Boolean(Object.values(this.prod_speClass[item['prodName']]).length))
        //console.log('prod_specify', Object.values(this.prod_specify[this.prodName])[0], Boolean(Object.values(this.prod_specify[item['prodName']]).length >= 2))
        if (this.addToCart) {
          console.log('關掉cart');
          this.quan = 1;
          this.addToCart = false;
        } else {
          if (hasSpeClass) {
            this.openAddToCart(item);
          } else {
            if (this.menuType == 'grid') {
              if (checkPrice >= 2) {
                this.openAddToCart(item);
              } else {
                this.addToBag(Object.values(this.prod_specify[this.prodName])[0]);
                this.bagConfirm();
              }
            } else {
              this.openAddToCart(item);
            }
          }
          if (this.orderList[this.prodName]) {
            // console.log(this.orderList)
          } else {
            this.getOrder();
          }
        }
      } else {
        this.bag = [];
        this.addToCart = false;
        this.quan = 1;
      }
    }
  }
  orderList = {};
  getOrder() {
    this.fetchURL('get', this.url + '/orderList/menu/' + this.storeId, {})
      .then(orderList => {
        // console.log(orderList);
        for (const key in orderList) {
          const orderItem = orderList[key];
          let orderKey = orderItem['orderKey'];
          let name = '';
          if (orderItem['name']) {
            if (orderItem['name'] == '現場顧客') {
              name = '現ＯＯＯ';
            } else {
              for (let i = 0; i < orderItem['name'].length; i++) {
                if (i == 0) {
                  name += (orderItem['name']).substring(0, 1);
                } else {
                  name += 'Ｏ';
                }
              }
            }
          }

          // console.log(orderItem);

          let createOrderTime = orderItem['createOrderTime'];
          this.fetchURL('get', this.url + '/itemList/menuList/' + this.storeId + '/' + orderKey, {})
            .then(itemList => {
              // console.log(itemList);
              for (const key in itemList) {
                const item = itemList[key];
                if (this.orderList[item['prodName']]) { } else { this.orderList[item['prodName']] = []; }
                if (this.orderList[item['prodName']][orderKey]) { } else { this.orderList[item['prodName']][orderKey] = {}; }
                // console.log(this.orderList);

                this.orderList[item['prodName']][orderKey] = {
                  'name': name,
                  'createOrderTime': createOrderTime,
                  "quan": item['quan']
                };
                // this.orderList[item['prodName']].push({
                //   'name': name,
                //   'createOrderTime': createOrderTime,
                //   "quan": item['quan']
                // });
                // console.log(this.orderList)
              }
            })
        }
      })
  }
  //========================================================================================

  bagClass = ['價格'];
  openAddToCart(item) {
    //var requiredList = ['價格'];
    this.bag['價格'] = {};
    if (this.speClassList) {
      if (this.speClassList[item['prodName']]) {
        var speClassList = this.orderByTime(this.speClassList[item['prodName']]);
        for (const key in speClassList) {
          const speClass = speClassList[key];//console.log(speClass,key);
          //console.log(this.bag, speClass, speClass['specType'],(speClass['specType'])>='1' ,parseInt(speClass['specType']) >= 1,Boolean(speClass['specType'] >= '1'));
          if (speClass['specType'] == '必選' || parseInt(speClass['specType']) >= 1) {
            //requiredList.push(speClass['speClass']);
            this.bag[speClass['speClass']] = {};
            this.bagClass.push(speClass['speClass']);
          }//console.log(this.bag, speClass, speClass['specType']);//, requiredList);
        }
      } else { }
    } else { }

    this.itemRemark = '';
    //console.log(this.prod_specify)
    if (this.prod_specify[item['prodName']]) {
      //   /*if (this.menuList[prodName]['updateField']) {
      //       this.getProdDetail(prodName);
      //       // this.presentLoading(2000).then(() => {
      //       this.updataData(prodName);
      //       // });
      //     } else { }*/
    } else {
      this.getProdDetail();
    }
    this.addToCart = true;
    console.log('打開addTo');
  }

  async addToBag(itemSpec) {
    //console.log('itemSpec', itemSpec);console.log('bag', this.bag);
    if (itemSpec['speClass']) {
      //prod_speClass
    } else {
      //prod_specify
      itemSpec['speClass'] = '價格';
    }
    //var bagClass = Object.keys(this.bag);
    if (itemSpec.speClass != '價格' && (this.speClassList[itemSpec.prodName][itemSpec.speClass]['specQuan'] > 1)) {
      if (this.bag[itemSpec.speClass]) { } else { this.bag[itemSpec.speClass] = {}; }
      if (this.bag[itemSpec.speClass][itemSpec.specName]) {
        delete this.bag[itemSpec.speClass][itemSpec.specName];
        var requClass = this.bagClass.some(classItem => {
          //console.log(itemSpec.speClass, classItem);
          return itemSpec.speClass == classItem;
        });//console.log('requClass', requClass);
        if (requClass) { } else { delete this.bag[itemSpec.speClass]; }
      } else {
        if (Object.values(this.bag[itemSpec.speClass]).length == this.speClassList[itemSpec.prodName][itemSpec.speClass]['specQuan']) {
          this.presentToast('「' + itemSpec.speClass + '」最多可選擇' + this.speClassList[itemSpec.prodName][itemSpec.speClass]['specQuan'])
        } else {
          this.bag[itemSpec.speClass][itemSpec.specName] = itemSpec;
        }
      }
    } else {
      if (this.bag[itemSpec.speClass] && this.bag[itemSpec.speClass][itemSpec.specName]) {
        this.bag[itemSpec.speClass] = {};
        var requClass = this.bagClass.some(classItem => {
          //console.log(itemSpec.speClass, classItem);
          return itemSpec.speClass == classItem;
        });//console.log('requClass', requClass);
        if (requClass) { } else { delete this.bag[itemSpec.speClass]; }
        //delete bagClass[itemSpec.speClass];
        //console.log(bagClass);
      } else {
        this.bag[itemSpec.speClass] = {};
        this.bag[itemSpec.speClass][itemSpec.specName] = itemSpec;
        //bagClass[itemSpec.speClass] = itemSpec.speClass;
      }//console.log('bag', this.bag); 
    }
    this.checkRequired();
  }

  checkRequired() {//async checkRequired() {
    //return new Promise<string>((resolve, rejects) => {
    var required = Object.values(this.bag).every(speClass => {//console.log(Boolean(Object.values(speClass).length));
      return Boolean(Object.values(speClass).length);
    }); //console.log(required);
    this.required = required;
    /*
      resolve();
      var required = Object.values(requiredList).every(speClass => {
        console.log(this.bag[speClass], Boolean(this.bag[speClass]), speClass, required);
        return this.bag[speClass];
      });
      this.required = required;
       });*/
  }

  bagConfirm() {
    var bagClass = Object.keys(this.bag);// console.log('bag', this.bag, 'bagClass', bagClass);
    if (this.required) {
      var cartSpec = "", cartPrice: number = 0;
      Object.values(bagClass).forEach(classItem => {//console.log('classItem',classItem);
        Object.values(this.bag[classItem]).forEach(specNameItem => {//console.log(this.bag, specNameItem, this.specifyList);
          if (cartSpec == "") {
            cartSpec += specNameItem['specName'];
          } else {
            cartSpec += '_' + specNameItem['specName'];
          }
          if (classItem == '價格') {
            cartPrice += parseInt(specNameItem['price']);
          } else {
            cartPrice += parseInt(this.specifyList[specNameItem['specName']]['price']);
          }
        });//console.log(cartSpec)
      });//console.log(this.cart_itemId);
      if (this.cart_itemId) { } else { this.cart_itemId = {}; }
      var cartQuan = 0;
      var quan: number = cartQuan + this.quan;
      var cartDetail = {
        'prodName': this.prodName,
        'className': this.className,
        'specName': cartSpec,
        'price': cartPrice,
        'quan': quan,
        'itemRemark': this.itemRemark
      };
      this.sentToCart(cartDetail).then(itemKey => {
        //this.cart_itemId[itemKey] = cartDetail;
        this.sumUpTotal();
        this.presentToast('成功加到購物車');
      }).catch(e => {
        // this.sentToCart(cartDetail).then(itemKey => {
        //   //this.cart_itemId[itemKey] = cartDetail;
        //   this.sumUpTotal();
        // });
      })
      this.presentAddToCart(false);
      this.itemRemark = '';
    } else {
      this.presentToast('必選未選');
    }
    //console.log(name_spec, cartSpec, cartPrice, cartQuan);
  }

  //========================================================================================
  checkOrderkey(): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      if (this.orderkey) {
        this.oldKey = this.orderkey;
        const path = `${this.url}/orderList/checkKey/${this.storeId}/${this.orderkey}`;

        this.fetchURL('get', path, {})
          .then(data => {
            if (data[0]['count(*)'] === 0) {
              resolve(this.orderkey);
            } else {
              this.generateUniqueID(resolve);
            }
          })
          .catch(e => {
            this.generateUniqueID(resolve);
          });
      } else {
        this.generateUniqueID(resolve);
      }
    });
  }

  // 生成随机 ID 并检查重复性
  generateUniqueID(resolve: (id: string) => void) {
    const randomID = this.userIDRandom();
    const checkPath = `${this.url}/orderList/checkKey/${this.storeId}/${randomID}`;

    this.fetchURL('get', checkPath, {})
      .then(data => {
        // 如果新生成的 ID 不重复，返回该 ID
        if (data[0]['count(*)'] === 0) {
          resolve(randomID);
        } else {
          // 如果重复，递归调用再次生成
          this.generateUniqueID(resolve);
        }
      })
      .catch(e => {
        console.error('Error checking random ID:', e);
        resolve(this.userIDRandom()); // 出错时再生成一个随机 ID
      });
  }

  // 随机 ID 生成函数
  userIDRandom(): string {
    const characters = "0123456789abcdefghijklmnopqrstuvwxyz+-_";
    const passwordLength = 22;
    let password = "";

    for (let i = 0; i < passwordLength; i++) {
      const randomIndex = Math.floor(Math.random() * characters.length);
      password += characters[randomIndex];
    }

    return this.storeId + "__" + password;
  }
  // checkOrderkey() {
  //   return new Promise<string>((resolve, reject) => {// alert(this.storeId + '/' + this.orderkey);
  //     if (this.orderkey) {
  //       this.oldKey = this.orderkey;
  //       var path = this.url + '/orderList/checkKey/' + this.storeId + '/' + this.orderkey;
  //       this.fetchURL('get', path, {})
  //         .then(data => {//alert(path + JSON.stringify(data));
  //           if (data[0]['count(*)'] == 0) {
  //             resolve(this.orderkey);
  //           } else {
  //             resolve(userIDRandom());
  //           }
  //         }).catch(e => {
  //           resolve(userIDRandom());
  //         });
  //     } else {
  //       resolve(userIDRandom());
  //     }
  //   });
  //   function userIDRandom() {
  //     var characters = "0123456789abcdefghijklmnopqrstuvwxyz+-_"
  //     var passwordlength = 16
  //     var password = ""
  //     var n = 0
  //     var randomnumber = 0
  //     while (n < passwordlength) {
  //       n++
  //       randomnumber = Math.floor(characters.length * Math.random());
  //       password += characters.substring(randomnumber, randomnumber + 1)
  //     }//alert(password);
  //     return password;
  //   }
  // }


  /*
    sentToCart(item) {
      return new Promise<string>((resolve, reject) => {
        var itemKey = (moment().valueOf()) + '_' + this.storeId; console.log(itemKey);//userIDRandom();
        this.checkOrderkey().then(orderkey => {
          this.orderkey = orderkey; console.log('checkOrderkey_then')
          var body: Object = {
            'prodName': item['prodName'],
            'className': item['className'],
            'specName': item['specName'],
            'quan': item['quan'],
            'price': item['price'],
            'itemRemark': item['itemRemark'],
            'storeId': this.storeId,
            'orderkey': orderkey,
            'itemKey': itemKey,
            'identity': this.storeId
          };//alert(JSON.stringify(body));
          this.fetchURL('post', this.url + '/itemList', body)
            .then(itemId => {//console.log(itemId);
              body["itemId"] = itemId;
              this.cart_itemId[itemKey] = body;
              var cartbody: Object = {
                'storeId': this.storeId,
                'orderkey': orderkey,
                'identity': this.storeId,
                'shopName': this.shopName,
                'mealStyle': this.mealStyle
              }; 
              this.fetchURL('get', this.url + '/cart/getorderKey/' + this.storeId, {})
                .then(res => {
                  // console.log(res[0], orderkey);
                  var data = res[0];
                  if (data['count(*)'] == 0) {
                    var path = this.url + '/cart';
                    this.fetchURL('post', path, cartbody)
                      .then(res => {
                        resolve(itemKey.toString());
                      }).catch(e => { console.log('httpClient_error', e); });
                  } else {
                    var path = this.url + '/cart/' + this.storeId + '/' + orderkey;
                    this.fetchURL('patch', path, cartbody)
                      .then(res => {
                        resolve(itemKey.toString());
                      }).catch(e => { console.log('httpClient_error', e); });
                  }
                }).catch(e => {
                  var path = this.url + '/cart';
                  this.fetchURL('post', path, cartbody)
                    .then(res => {
                      resolve(itemKey.toString());
                    }).catch(e => { console.log('httpClient_error', e); });
                });
            }).catch(e => { reject(e); });
        }).catch(orderkey => {
          console.log('checkOrderkey_catch')
          this.orderkey = orderkey;
          var body: Object = {
            'prodName': item['prodName'],
            'className': item['className'],
            'specName': item['specName'],
            'quan': item['quan'],
            'price': item['price'],
            'itemRemark': item['itemRemark'],
            'storeId': this.storeId,
            'orderkey': orderkey,
            'itemKey': itemKey,
            'identity': this.storeId
          };//alert(JSON.stringify(body));
          this.fetchURL('post', this.url + '/itemList', body)
            .then(itemId => {//console.log(itemId);
              body["itemId"] = itemId;
              this.cart_itemId[itemKey] = body;
              var cartbody: Object = {
                'storeId': this.storeId,
                'orderkey': orderkey,
                'identity': this.storeId,
                'shopName': this.shopName,
                'mealStyle': this.mealStyle
              }; this.fetchURL('get', this.url + '/cart/getorderKey/' + this.storeId, {})
                .then(res => {
                  // console.log(res[0], orderkey);
                  var data = res[0];
                  if (data['count(*)'] == 0) {
                    var path = this.url + '/cart';
                    this.fetchURL('post', path, cartbody)
                      .then(res => {
                        resolve(itemKey.toString());
                      }).catch(e => { console.log('httpClient_error', e); });
                  } else {
                    var path = this.url + '/cart/' + this.storeId + '/' + orderkey;
                    this.fetchURL('patch', path, cartbody)
                      .then(res => {
                        resolve(itemKey.toString());
                      }).catch(e => { console.log('httpClient_error', e); });
                  }
                }).catch(e => {
                  var path = this.url + '/cart';
                  this.fetchURL('post', path, cartbody)
                    .then(res => {
                      resolve(itemKey.toString());
                    }).catch(e => { console.log('httpClient_error', e); });
                });
            }).catch(e => { reject(e); });
        });
      });
    }
    */

  async checkNsentCart(cartbody) {
    try {
      const res = await this.fetchURL('get', `${this.url}/cart/getorderKey/${this.storeId}`, {});
      if (res) {
        await this.manageCart('patch', cartbody);
      } else {
        await this.manageCart('post', cartbody);
      }
      // return itemKey.toString();

    } catch (error) {
      // console.error('Error in sentToCart:', error);
      const cartbody: Object = {
        'storeId': this.storeId,
        'orderkey': this.orderkey,
        'identity': this.storeId,
        'shopName': this.shopName,
        'mealStyle': this.mealStyle
      };
      await this.manageCart('post', cartbody);
      throw error;


    }
  }
  async sentToCart(item): Promise<string> {

    const itemKey = `${moment().valueOf()}_${this.storeId}`;
    console.log(itemKey);
    this.orderkey = await this.checkOrderkey();
    console.log('checkOrderkey_then');
    const body: Object = {
      'prodName': item['prodName'],
      'className': item['className'],
      'specName': item['specName'],
      'quan': item['quan'],
      'price': item['price'],
      'itemRemark': item['itemRemark'],
      'storeId': this.storeId,
      'orderkey': this.orderkey,
      'itemKey': itemKey,
      'identity': this.storeId
    };

    const itemId = await this.fetchURL('post', `${this.url}/itemList`, body);
    body["itemId"] = itemId;
    this.cart_itemId[itemKey] = body;

    const cartbody: Object = {
      'storeId': this.storeId,
      'orderkey': this.orderkey,
      'identity': this.storeId,
      'shopName': this.shopName,
      'mealStyle': this.mealStyle
    };
    this.checkNsentCart(cartbody);
    // const res = await this.fetchURL('get', `${this.url}/cart/getorderKey/${this.storeId}`, {});
    //   if (res) {
    //     await this.manageCart('patch', cartbody);
    //   } else {
    //     await this.manageCart('post', cartbody);
    //   }
      return itemKey.toString();

    // } catch (error) {
    //   // console.error('Error in sentToCart:', error);
    //   const cartbody: Object = {
    //     'storeId': this.storeId,
    //     'orderkey': this.orderkey,
    //     'identity': this.storeId,
    //     'shopName': this.shopName,
    //     'mealStyle': this.mealStyle
    //   };
    //   await this.manageCart('post', cartbody);
    //   throw error;
    // }
  }

  async manageCart(method: 'post' | 'patch', cartbody: Object): Promise<void> {
    try {
      const path = method === 'post' ? `${this.url}/cart` : `${this.url}/cart/${this.storeId}/${this.orderkey}`;
      await this.fetchURL(method, path, cartbody); // 添加 await 确保异步操作完成
    } catch (e) {
      console.log('httpClient_error', e);
      throw e;
    }
  }

  presentShareCard() {
    this.getShopInfo().then(shopInfo => {
      this.shopName = shopInfo[0]['shopName'];
      this.storeUrl = "http://www.freeshops.co/";
      this.shopUrl = "http://www.freeshops.co/cs/" + this.storeId;
      this.shopUrlhttps = "https://www.freeshops.co/cs/" + this.storeId;


      if (this.shareCard) {
        this.shareCard = false;
        console.log('關掉cart');
      } else {
        this.shareCard = true;
        console.log('打開cart');
        // const canvas = document.querySelector("canvas") as HTMLCanvasElement;
        // canvas.style.width = "300px";
        // canvas.style.height = "300px";
      }
    });
  }
  presentCart() {
    if (this.addToCart || this.shopInfoCard || this.deliveryCard || this.discountCard || this.newProdCard) {//這個開著就先關掉
      this.addToCart = false;
      this.cardType = false;
      this.shopInfoCard = false;
      this.deliveryCard = false;
      this.discountCard = false;
      this.newProdCard = false;
    } else {
      if (this.cartCard) {
        this.cartCard = false;
        console.log('關掉cart');
      } else {
        console.log(this.cart_itemId, Object.values(this.cart_itemId).length);
        if (this.cart_itemId && Object.values(this.cart_itemId).length == 0) {
          this.presentToast('購物車沒有商品');
        } else {
          //this.getCart();
          this.cartCard = true;
          console.log('打開cart');
        }
      }
    }
  }
  sumUpTotal() {
    var cartTotal = 0;
    this.cartTotal = 0;
    for (const key in this.cart_itemId) {
      const itemId = this.cart_itemId[key];
      if (itemId['price'] > 0) {
        cartTotal = itemId['price'] * itemId['quan'];
      } else {
        cartTotal = 0;
      }
      this.cartTotal += cartTotal;
    }
    console.log('sumUpTotal', this.cartTotal);
  }
  //============================================================================

  cartAddQuan(item, quan, i) {
    console.log(this.cart_itemId, item, quan, item['itemKey']);
    quan++;
    this.cart_itemId[item['itemKey']]['quan'] = quan;
    if (this.cart_itemId[item['itemKey']]['itemKey']) {
      this.loading.create({ message: '取得菜單中...' }).then((response) => {
        response.present();
        this.setDB_itemQuan('patch', item['itemKey'], quan)
          .then(res => {
            this.loading.dismiss().then(res => { /*console.log(res);*/ }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
          }).catch(e => {
            this.loading.dismiss().then(res => { this.presentToast('網路不穩請重新嘗試') })
          })
      });
    }
    this.cartTotal = this.cartTotal + item['price'];
  }
  cartRmQuan(item, quan, i) {
    console.log(this.cart_itemId, item, quan, item['itemKey']);
    if (quan > 1) {
      quan--;
      this.cart_itemId[item['itemKey']]['quan'] = quan;
      if (this.cart_itemId[item['itemKey']]['itemKey']) {
        this.loading.create({ message: '取得菜單中...' }).then((response) => {
          response.present();
          this.setDB_itemQuan('patch', item['itemKey'], quan)
            .then(res => {
              this.loading.dismiss().then(res => { /*console.log(res);*/ }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
            }).catch(e => {
              this.loading.dismiss().then(res => { this.presentToast('網路不穩請重新嘗試') })
            })
        });
      }
    } else {
      this.loading.create({ message: '正在刪除...' }).then((response) => {
        response.present();
        if (this.cart_itemId[item['itemKey']]['itemKey']) {
          this.setDB_itemQuan('delete', this.cart_itemId[item['itemKey']]['itemKey'], {}).then(() => {
            delete this.cart_itemId[item['itemKey']]; //this.cart_itemId.splice(i, 1);
            this.changeRef.detectChanges();//console.log(this.cart_itemId, Boolean(this.cart_itemId))
            if (Object.values(this.cart_itemId).length) { } else { this.presentCart(); }
            this.loading.dismiss().then(res => { /*console.log(res);*/ }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
          }).catch(e => {
            this.loading.dismiss().then(res => { this.presentToast('網路不穩請重新嘗試') })
          });
        }
      });
    }
    this.cartTotal = this.cartTotal - item['price'];
  }

  async deleteCartItem(slidingItem, item, i) {
    console.log(slidingItem, item, item['itemKey']);
    if (this.cart_itemId[item['itemKey']]) {
      this.loading.create({ message: '正在刪除...' }).then((response) => {
        response.present();
        this.setDB_itemQuan('delete', this.cart_itemId[item['itemKey']]['itemKey'], {})
          .then(res => {
            delete this.cart_itemId[item['itemKey']];//this.cart_itemId.splice(i, 1);
            let cartTotal = this.cartTotal
            this.cartTotal = cartTotal - (item['quan'] * item['price']);
            this.changeRef.detectChanges();
            if (Object.values(this.cart_itemId).length) { } else { this.presentCart(); }
            this.loading.dismiss().then(res => { /*console.log(res);*/ }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
          }).catch(e => {
            this.loading.dismiss().then(res => { this.presentToast('網路不穩請重新嘗試') })
          })
      });
    } else {
      this.presentToast('請重新整理後再試');
    }
    // var total = item['price'] * item['quan'];
    // this.cartTotal = this.cartTotal - total;
    slidingItem.close(); // <-- this is the important bit!
  }


  setDB_itemQuan(method, itemKey, quan) {
    return new Promise<object | void>((resolve, reject) => {
      // console.log('setDB_itemQuan', this.cart_itemId);
      var path = this.url + '/itemList/' + this.storeId + '/' + itemKey;
      if (method == 'patch') {
        var body: Object = { 'quan': quan }
        this.fetchURL('patch', path, body)
          .then(data => {
            // this.navStorage.getItem('itemList').then(data => {
            //   data[i]['quan'] = quan;
            //   this.navStorage.setItem('itemList', data).then(res => {
            //     console.log(JSON.stringify(res));//console.log('itemList', data);//
            //   })
            // })
            //this.presentCartReady = true;
            resolve();
          }).catch(e => { reject(); console.log('httpClient_error', e); });
      } else {
        this.fetchURL('delete', path, {})
          .then(data => {
            // this.navStorage.getItem('itemList').then(data => {
            //   var aa = []; aa = data;
            //   aa.splice(i, 1);
            //   this.navStorage.setItem('itemList', aa).then(res => {
            //     console.log(JSON.stringify(res));//console.log('itemList', data);//
            //   });
            // });
            //this.presentCartReady = true;
            this.presentToast('已刪除');
            resolve();
          }).catch(e => { reject(); console.log('httpClient_error', e); });
      }
    });
  }



  //============================================================================

  changeMeal(mealStyle) {
    this.mealStyle = mealStyle;
  }
  addQuan() {
    var quan = this.quan;
    quan++;
    this.quan = quan;
  }
  rmQuan() {
    var quan = this.quan;
    if (quan > 1) {
      quan--;
    } else {
      this.presentToast('只剩一個了！！！');
    }
    this.quan = quan;
  }



  async presentLoading(sec) {
    const loading = await this.loading.create({
      cssClass: 'my-custom-class',
      translucent: true,
      message: '',
      duration: sec
    });
    await loading.present();
    const { role, data } = await loading.onDidDismiss();
  }



  stopSellingProd(item) {
    var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
    var option = { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) };
    let path = this.url + '/menuList/id/' + this.storeId + '/' + item['prodId'];
    if (item['stopSelling'] == 0) { item['stopSelling'] = 1; } else { item['stopSelling'] = 0; }
    var body: Object = {
      'stopSelling': item['stopSelling']
    };

    this.fetchURL('patch', path, body)
      .then(res => {
        console.log(res);
      }).catch(e => { console.log('httpClient_error', e); });
  }


  getShopInfo() {
    return new Promise<object>((resolve, reject) => {
      var path = this.url + '/shopInfo/2/' + this.storeId;
      this.fetchURL('get', path, {})
        .then(res => {//console.log(res);    
          this.shopInfo = res[0];
          if (res[0]['uber']) {
            if (res[0]['uber'] == 'no' || res[0]['uber'] == 'work' || res[0]['uber'] == 'want' || res[0]['uber'] == 'stop') {
              if (this.storeId == 'hi4n5qgb') {
                this.shopUber = true;
                this.shopInfo['uber'] = 'e6f7c061-36d8-5f66-920c-5cd43dc25f79';
              }
            } else {
              this.shopUber = true;
            }
          }

          this.shopName = res[0]['shopName'];
          this.isClosed = res[0]['isClosed']; console.log(this.isClosed)
          if (this.isClosed) { this.presentClosed(); }
          // if (res[0]['shopType'] == 'fresh') { this.menuType = 'list' }
          resolve(res);
        }).catch(e => { });
    });
  }

  cardType;
  shopInfo;
  shopUber = false;
  shopInfoCard;
  deliveryCard
  discountCard;
  newProdCard;
  presentShopInfo() {
    this.getFee();
    this.cardType = 'shopInfoCard';
    if (this.addToCart || this.cartCard) {
      this.addToCart = false;
      this.cartCard = false;
    } else {
      if (this.shopInfoCard) {
        this.shopInfoCard = false;
        this.cardType = false;
        this.barBtn = '';
      } else {
        if (this.shopInfo) { } else {
          this.getShopInfo().then(shopInfo => {
            //console.log(shopInfo[0]);
          });
        }
        this.shopInfoCard = true;
        this.barBtn = '聯繫';
      }
    }
  }
  async presentClosed() {
    function substring(prop, n) {
      return prop.substring(0, n);
    }
    this.shopInfo['businessDay'].includes(moment().format('E'))
    let msg = '';//console.log(Boolean(msg))
    // 

    msg += `<div></div>
    <div>您已開啟暫停接單模式</div>`
    const alert = await this.alertController.create({
      header: '目前暫停接受新訂單',
      message: msg,//message: msg, subHeader: msg,
      buttons: [
        {
          text: '暫停接單', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('取消'); }
        },
        {
          text: '開始接單', cssClass: 'secondary', handler: () => {
            this.loading.create().then((response) => {
              response.present();
              var path = this.url + '/shopInfo/' + this.storeId;
              this.fetchURL('patch', path, { 'isClosed': 0 }).then(() => {
                this.loading.dismiss().then(res => { })
              }).catch(e => {
                this.presentToast('請至「帳戶」>「線上點餐、運費規則」>「關閉暫停接單」');
              })
            });
          }
        }
      ]
    });
    await alert.present();
  }
  presentDeliver() {
    this.cardType = 'deliveryCard';
    if (this.addToCart || this.cartCard) {
      this.addToCart = false;
      this.cartCard = false;
    } else {
      if (this.shopInfoCard) {
        this.shopInfoCard = false;
      }
      if (this.deliveryCard) {
        this.deliveryCard = false;
        this.cardType = '';
      } else {
        this.deliveryCard = true;
        if (this.shopInfoCard) {
          this.shopInfoCard = false;
        }
      }
    }
  }


  presentDiscount() {
    this.getFee();
    this.cardType = 'discountCard';
    if (this.addToCart || this.cartCard) {
      this.addToCart = false;
      this.cartCard = false;
    } else {
      if (this.discountCard) {
        this.discountCard = false;
        this.shopInfoCard = true;
        this.cardType = 'shopInfoCard';
      } else {
        this.discountCard = true;
        this.shopInfoCard = false;
        this.cardType = 'discountCard';
      }
    }
  }
  presentNewProd() {
    this.cardType = 'newProdCard';
    if (this.addToCart || this.cartCard) {
      this.addToCart = false;
      this.cartCard = false;
    } else {
      if (this.newProdCard) {
        this.newProdCard = false;
        this.cardType = false;
      } else {
        if (this.shopInfo) { } else {

        }
        this.newProdCard = true;
      }
    }
  }
  //=======================================

  showDeli;
  showDisc;

  fee;
  getFee() {
    var path = this.url + '/fee/' + this.storeId;
    this.fetchURL('get', path, {})
      .then(res => {//console.log(res);
        this.fee = {};
        var setDeli = ''; var setDisc = '';
        for (const key in res) {
          const item = res[key];
          if (item['feeKey'] == 'freeShipping') {
            setDeli = item['freeShippingConditions'];
            this.fee['freeShipping'] = item['fee'];
          }
          if (item['feeKey'] == 'deliveryFee') {
            this.fee['deliveryFee'] = item['fee'];
          }
          if (item['feeKey'] == 'discount') {
            setDisc = item['freeShippingConditions'];
          }
        }
        console.log(this.fee);

        if (setDeli) { this.showDeli = setDeli.split('\n'); } else { this.showDeli = setDeli; }
        if (setDisc) { this.showDisc = setDisc.split('\n'); } else { this.showDisc = setDisc; }
      }).catch(e => { console.log('httpClient_error', e); });
  }


  //=======================================


  addDB_menuClass(className) {
    return new Promise<object | void | void>((resolve, reject) => {
      console.log('addDB_menuClass');
      var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
      var path = this.url + '/menuClass';
      var body: Object = {
        'storeId': this.storeId,
        'className': className
      };
      //console.log(body, this.menuClass);

      this.fetchURL('post', path, body)
        .then(res => {
          resolve();
        }).catch(e => { console.log('httpClient_error', e); });
    });

  }
  async addClass() {
    const alert = await this.alertController.create({
      header: '分類名稱',
      inputs: [{ name: 'className', type: 'text', placeholder: '分類名稱' },],
      buttons: [
        { text: '取消', cssClass: 'secondary', handler: () => { } },
        {
          text: '確定', handler: data => {
            if (data['className']) {

              var DBHasThisName: boolean = false;
              var className: string = data.className;
              //console.log(Boolean(Object.values(this.menuClass)));
              if (Object.values(this.menuClass)) {
                DBHasThisName = Object.values(this.menuClass).some(classItem => {
                  //console.log(classItem, className);
                  return classItem['className'] == className;
                });
                if (DBHasThisName) {
                  this.presentToast("已存在此分類");
                } else {
                  this.addDB_menuClass(className).then(() => {
                    this.presentToast("新增成功");
                    //console.log(this.menuClass);
                    var currenTime = moment().format('YYYYMMDDHHmmss');
                    this.menuClass[className] = { 'className': className, 'createTime': currenTime };
                    this.changeRef.detectChanges();
                    //console.log(this.menuClass);
                  });
                }
              } else {
                this.addDB_menuClass(className).then(() => {
                  this.presentToast("新增成功");
                  //console.log(this.menuClass);
                  var currenTime = moment().format('YYYYMMDDHHmmss');
                  this.menuClass[className] = { 'className': className, 'createTime': currenTime };
                  //console.log(this.menuClass);
                  this.changeRef.detectChanges();
                });
              }
            } else {
              this.presentToast('未輸入');
            }

          }
        }
      ]
    });
    await alert.present();
  }


  async editClass(classItem) {
    //console.log(classItem);
    var oldClassName = classItem['className'];
    const alert = await this.alertController.create({
      header: '編輯分類',
      inputs: [
        { name: 'className', value: oldClassName, type: 'text', placeholder: '分類名稱' },
      ],
      buttons: [
        {
          text: '刪除分類', cssClass: 'secondary',
          handler: () => {
            this.deleteClass(classItem);
          }
        }, {
          text: '確定', handler: data => {
            if (data.className == oldClassName) { } else {
              var DBHasThisName: boolean = false;
              var className: string = data.className;

              DBHasThisName = Object.values(this.menuClass).some(classItem => {
                //console.log(classItem, className);
                return classItem['className'] == className;
              });
              if (DBHasThisName) {
                this.presentToast("已存在此分類");
              } else {
                var path = this.url + '/menuClass/' + this.storeId;
                var currenTime = moment().format('YYYYMMDDHHmmss');
                this.fetchURL('patch', path, { 'oldClass': oldClassName, 'className': className, 'createTime': currenTime })
                  .then(async res => {
                    delete this.menuClass[oldClassName];
                    this.menuClass[className] = { 'className': className, 'createTime': currenTime };
                    //console.log(this.grid_menu)
                    if (this.menuType == 'grid') {
                      for (let prod in this.grid_menu[oldClassName]) {
                        //console.log(prod, this.grid_menu);
                        //Object.values(this.menuList).forEach(prod => {                    });
                        if (prod['className'] == oldClassName) {

                          this.grid_menu[className] = this.grid_menu[oldClassName];
                        }
                        //  await this.patchMenu(this.grid_menu[oldClassName][prod], oldClassName, className);
                      }
                    } else {
                      for (let prodName in this.menuList) {
                        console.log(prodName, this.menuList[prodName]);
                        //Object.values(this.menuList).forEach(prod => {                    });
                        let prod = this.menuList[prodName];
                        if (prod['className'] == oldClassName) {
                          if (this.menuType == 'grid') {
                          } else {
                            this.menuList[prod['prodName']]['className'] = className;
                          }
                          this.grid_menu[className] = this.grid_menu[oldClassName];
                        }
                        // await this.patchMenu(this.menuList[prodName], oldClassName, className);
                      }
                    }
                    this.presentToast('修改成功');
                    console.log("done");
                    delete this.grid_menu[oldClassName];

                    this.className = className;
                    this.getDB_menu();
                    this.showList(className).then(() => {
                      //console.log("showList");
                      this.changeRef.detectChanges();
                    });
                  }).catch(e => { console.log('httpClient_error', e); });
              }
            }
          }
        }
      ]
    });
    await alert.present();
  }

  patchMenu(prod, oldClassName, className) {
    return new Promise<object | void | void>((resolve, reject) => {
      // console.log(prod);
      //console.log(this.menuList);
      if (prod['className'] == oldClassName) {
        if (this.menuType == 'grid') {
        } else {
          this.menuList[prod['prodName']]['className'] = className;
        }
        this.grid_menu[className] = this.grid_menu[oldClassName];
        let path = this.url + '/menuList/id/' + this.storeId + '/' + prod['prodId'];
        var body: Object = {
          'className': className
        };
        this.fetchURL('patch', path, body).then(res => {
          console.log('修改' + prod['prodName']);
          resolve();
        }).catch(e => { resolve(); console.log('httpClient_error', e); });
      }
    });
  }
  slot = false;
  presentSlot() {
    function patchMenuList(that, path, body) {
      return new Promise<void>((resolve, rejects) => {
        console.log(body);
        that.fetchURL('patch', path, body)
          .then(res => {
            resolve();
          }).catch(e => { console.log('httpClient_error', e); });
      });
    }
    if (this.slot) {
      this.slot = false;
      for (let i = 0; i < this.prod_slotList.length; i++) {
        const prodName = this.prod_slotList[i];
        console.log(prodName, this.nametoid[prodName]);
        var path = this.url + '/menuList/id/' + this.storeId + '/' + this.nametoid[prodName];

        var body: Object = {
          'slot': i + 1
        };
        patchMenuList(this, path, body).then(v => {
          //console.log(i, 'patchMenuList'); i++;
        });
        // this.fetchURL('patch', path, body).then(res => { }).catch(e => { console.log('httpClient_error', e); });
      }
      for (let i = 0; i < this.class_slotList.length; i++) {
        const className = this.class_slotList[i];
        console.log(className);
        var path = this.url + '/menuClass/slot/' + this.storeId;
        var body: Object = {
          'className': className,
          'slot': i + 1
        };
        patchMenuList(this, path, body).then(v => {
          //console.log(i, 'patchClassList'); i++;
        });
        // this.fetchURL('patch', path, body).then(res => { }).catch(e => { console.log('httpClient_error', e); });
      }
    } else {
      this.slot = true;
    }
  }
  prod_slotList = [];
  nametoid = {};
  slotProd(item, menuIndex) {
    this.prod_slotList = [];
    //console.log(item, menuIndex);
    var grid_classList = this.orderByTime(this.grid_menu[item['className']])
    for (const key in grid_classList) {
      const prod = grid_classList[key];
      //console.log(prod, Boolean(prod['slot']), prod['slot']);
      this.prod_slotList.push(prod['prodName']);
      this.nametoid[prod['prodName']] = prod['prodId'];
    }
    //console.log(grid_classList.length - 1, grid_classList.length - 1 == menuIndex, menuIndex);
    //console.log('slot_Menu_Before', this.slot_Menu);
    if (grid_classList.length - 1 == menuIndex) {//3==3
      var new_slot_Menu = [];
      for (let i = 0; i < this.prod_slotList.length; i++) {
        console.log('i = ', i, this.prod_slotList.length);
        if (i == 0) {
          new_slot_Menu[i] = this.prod_slotList[this.prod_slotList.length - 1];
        } else {
          new_slot_Menu[i] = this.prod_slotList[i - 1];
        }
      }
      //console.log(new_slot_Menu);
      this.prod_slotList = new_slot_Menu;
    } else {
      var temp = this.prod_slotList[menuIndex];
      this.prod_slotList[menuIndex] = this.prod_slotList[menuIndex + 1];
      this.prod_slotList[menuIndex + 1] = temp;
    }
    for (let i = 0; i < this.prod_slotList.length; i++) {
      const prodName = this.prod_slotList[i];
      this.grid_menu[item['className']][prodName]['slot'] = i + 1;
      // this.menuList
    }
    //console.log('slot_Menu_After', this.slot_Menu);
    console.log('grid_menu', this.grid_menu[item['className']]);
    console.log('menuList', this.menuList);

    //this.grid_menu[item['className']][item['prodName']]['slot'] = this.grid_menu[item['className']][item['prodName']]['slot'] + 2;
    //console.log(this.grid_menu[item['className']]);

  }

  class_slotList = [];
  slotClass(item, menuIndex) {
    this.class_slotList = [];
    //console.log(item, menuIndex); console.log('class', this.menuClass);
    var grid_List = this.orderByTime(this.menuClass)
    //console.log('grid_List', grid_List);

    for (const key in grid_List) {
      const item = grid_List[key];
      //console.log(item, Boolean(item['slot']), item['slot']);
      this.class_slotList.push(item['className']);
    }
    //console.log(grid_List.length - 1, grid_List.length - 1 == menuIndex, menuIndex);
    //console.log('slot_Menu_Before', this.class_slotList);
    if (grid_List.length - 1 == menuIndex) {//3==3
      var new_slot_Menu = [];
      for (let i = 0; i < this.class_slotList.length; i++) {
        //console.log('i = ', i, this.class_slotList.length);
        if (i == 0) {
          new_slot_Menu[i] = this.class_slotList[this.class_slotList.length - 1];
        } else {
          new_slot_Menu[i] = this.class_slotList[i - 1];
        }
      }
      //console.log(new_slot_Menu);
      this.class_slotList = new_slot_Menu;
    } else {
      var temp = this.class_slotList[menuIndex];
      this.class_slotList[menuIndex] = this.class_slotList[menuIndex + 1];
      this.class_slotList[menuIndex + 1] = temp;
    }
    for (let i = 0; i < this.class_slotList.length; i++) {
      this.menuClass[this.class_slotList[i]]['slot'] = i + 1;
      console.log('menuClass', this.menuClass, this.class_slotList[i], i);
    }
    console.log('slot_Menu_After', this.class_slotList);
    console.log('grid_menu', this.grid_menu[item['className']]);
    //this.grid_menu[item['className']][item['prodName']]['slot'] = this.grid_menu[item['className']][item['prodName']]['slot'] + 2;
    //console.log(this.grid_menu[item['className']]);
  }
  async chooseProductAction(item) {
    console.log(item);
    var prodStatus = item['stopSelling'];
    var prodStatusIcon;
    if (item['stopSelling']) {
      var prodStatusHeader = '開賣商品';
      prodStatusIcon = 'ios-checkmark-circle-outline';
      prodStatus = false;
    } else {
      var prodStatusHeader = '停賣商品';
      prodStatusIcon = 'ios-remove-circle-outline';
      prodStatus = true;
    }
    const actionSheet = await this.actionSheetController.create({
      header: '編輯  ' + item['prodName'],
      buttons: [
        { text: prodStatusHeader, icon: prodStatusIcon, handler: () => { this.stopSellingProd(item); } },
        {
          text: '編輯商品', icon: 'md-create', handler: () => {
            this.navStorage.setItem('shopInfo', {
              storeId: this.storeId,
              nowUser: this.storeId,
              shopName: this.shopName,
              className: this.className,
              // lastPage: 'menu',
              status: 'logged_in',
              identity: 'store'
            });
            this.router.navigateByUrl('/addNewSpec/id/' + item['prodId']);
          }
        },
        { text: '刪除商品', icon: 'ios-trash', handler: () => { this.deleteItem(item); console.log('刪除'); } },
        { text: '取消', role: 'cancel', handler: () => { console.log('Cancel clicked', item); } }
      ]
    });
    await actionSheet.present();
  }


  async deleteItem(item) {
    const alert = await this.alertController.create({
      header: '確定刪除「 ' + item['prodName'] + ' 」？',
      subHeader: '底下規格會一併刪除',
      buttons: [
        {
          text: '取消',
          role: 'cancel',
          cssClass: 'secondary',
          handler: () => { console.log('取消刪除', item['prodName']); }
        }, {
          text: '確定',
          handler: data => {
            // let path = this.url + '/menuList/' + this.storeId + '/' + item['prodName'];
            let path = this.url + '/menuList/id/' + this.storeId + '/' + item['prodId'];

            this.fetchURL('delete', path, {})
              .then(res => {
                // this.getDB_menu();
                delete this.grid_menu[item['className']][item['prodName']];
                delete this.menuList[item['prodName']];
                delete this.speClassList[item['prodName']];
                delete this.specifyList[item['prodName']];
                delete this.prod_speClass[item['prodName']];
                this.changeRef.detectChanges();
                // this.deleteProd(item);
              }).catch(e => { console.log('httpClient_error', e); });

          }
        }
      ]
    });
    await alert.present();
  }
  async deleteClass(item) {
    //console.log(item['className']);
    const alert = await this.alertController.create({
      header: '刪除「 ' + item['className'] + ' 」，底下產品規格也會一併移除',
      buttons: [
        {
          text: '取消刪除',
          role: 'cancel',
          cssClass: 'secondary',
          handler: () => { console.log('取消刪除', item); }
        }, {
          text: '確定刪除',
          handler: data => {
            this.deleteDB_menuClass(item['className']);
          }
        }
      ]
    });
    await alert.present();
  }

  deleteDB_menuClass(className) {
    var path = this.url + '/menuClass/' + this.storeId;

    this.fetchURL('post', path, { className: className })
      .then(res => {
        this.presentToast('已刪除' + className);
        delete this.menuClass[className];

        this.className = '';
        this.fetchURL('delete', this.url + '/menuList/class/' + this.storeId + '/' + className, {}).then(res => {
          this.presentToast('已刪除分類底下產品');
          for (const key in this.menuList) {
            const prod = this.menuList[key]; //console.log(prod);
            if (prod['className'] == className) {
              delete this.menuList[prod['prodName']];
              delete this.grid_menu[prod['className']][prod['prodName']];
              // this.deleteProd(prod);
            }
          }
          this.getDB_menu();
          this.changeRef.detectChanges();
        }).catch(e => { });
        //this.changeRef.detectChanges();
      }).catch(e => { console.log('httpClient_error', e); });
  }

  // deleteProd(item) {
  //   //console.log('deleteProd', item);
  //   this.presentToast('已刪除');
  //   delete this.grid_menu[item['className']][item['prodName']];
  //   delete this.menuList[item['prodName']];
  //   this.changeRef.detectChanges();
  //   //console.log(this.prod_specify);

  //   this.fetchURL('delete', this.url + '/prod_specify/' + this.storeId + '/' + item['prodName'], {})
  //     .then(res => {
  //       //console.log(this.url + '/prod_specify/' + this.storeId + '/' + item['prodName']);
  //     }).catch(e => { console.log('httpClient_error', e); });
  //   //console.log(this.speClassList);
  //   this.fetchURL('delete', this.url + '/speClassList/' + this.storeId + '/' + item['prodName'], {})
  //     .then(res => {
  //       //console.log('/speClassList/' + this.storeId + '/' + item['prodName']);
  //     }).catch(e => { console.log('httpClient_error', e); });
  //   //console.log(this.prod_speClass);
  //   this.fetchURL('delete', this.url + '/prod_speClass/' + this.storeId + '/' + item['prodName'], {})
  //     .then(res => {
  //       //console.log('/prod_speClass/' + this.storeId + '/' + item['prodName'], {});
  //     }).catch(e => { console.log('httpClient_error', e); });
  //   //this.presentToast('未啟用');// this.afDB.list(this.userId + '/menuList/' + this.className + '/' + item['name']).remove();
  // }


  addNewProd(className: string) {
    if (className && className.length) {
      //page   addProd  /className  edit  /className/itemName
      this.navStorage.setItem('shopInfo', {
        storeId: this.storeId,
        nowUser: this.storeId,
        shopName: this.shopName,
        className: className,
        // lastPage: 'menu',
        status: 'logged_in',
        identity: 'store'
      });
      this.router.navigateByUrl('/addNewSpec');
    } else {
      this.presentToast('先選擇左方類別');
    }
  }

  async clear() {
    const alert = await this.alertController.create({
      header: '確定清空購物車？',
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('取消'); }
        }, {
          text: '清空', cssClass: 'secondary', handler: () => {
            // this.navStorage.remove('itemList').then(res => {
            //   this.navStorage.remove('cart').then(res => {
            //     this.cartTotal = 0;
            //     this.cart_itemId = [];
            //     this.changeRef.detectChanges();
            //     this.getCart();
            //   });
            // });

            this.fetchURL('delete', this.url + '/itemList/order/' + this.storeId + '/' + this.orderkey, {})
              .then(res => {
                this.fetchURL('delete', this.url + '/cart/' + this.storeId + '/' + this.orderkey, {})
                  .then(res => {
                    this.cartTotal = 0;
                    this.cart_itemId = [];
                    this.orderkey = undefined;
                    this.changeRef.detectChanges();
                    this.getCart();
                  }).catch(e => { console.log('httpClient_error', e); });
              }).catch(e => { console.log('httpClient_error', e); });
            this.sumUpTotal();
            this.presentCart();
            console.log('刪除,關掉cart');
          }
        }
      ]
    });
    await alert.present();
  }

  patchQuan(quan) {
    this.quan = parseInt(quan);
  }
  patchCartQuan(cartItem, i) {
    console.log(this.cart_itemId);
    console.log(cartItem);

    //  console.log(this.cart_itemId.indexOf(cartItem['itemKey']))
    this.setDB_itemQuan('patch', cartItem['itemKey'], cartItem['quan']);
    var cartTotal = 0;
    for (const key in this.cart_itemId) {
      const item = this.cart_itemId[key];
      console.log(item);
      cartTotal += item['quan'] * item['price'];
    }
    console.log(cartTotal);

    this.cartTotal = cartTotal;
    console.log(this.cartTotal);

    //  this.fetchURL('patch',this.url+'/cart/')

  }

  // checkDetail() {
  //   if (this.cart_itemId && this.cart_itemId.length == 0) {
  //     this.presentToast('購物車沒有商品');
  //   } else {
  //     //this.presentLoading(1500);
  //     console.log('checkDetail');
  //     this.getCart();
  //     this.goToCheckOut();
  //   }
  // }
  checkDetail() {
    this.loading.create().then((response) => {
      response.present();
      this.getCart().then(async () => {
        if (this.cart_itemId) {
          if (Object.values(this.cart_itemId).length) {
            console.log('checkDetail');
            for (const key in this.cart_itemId) {
              const item = this.cart_itemId[key];//console.log(item['prodName'], key);
              if (item['className'] == '價格調整') { } else {
                await this.checkSelling_menu(item, key).then(() => { });
                await this.checkSelling_prod_specify(item, key)
                  .then(newTotal => {
                    //烏龍鮮奶茶（10升＿5分糖＿多冰）
                    //愛文芒果乾（1包）
                    // console.log(item['specName'], item['specName'].indexOf('_') >= 0)
                    // console.log(this.cart_itemId[key]['price'], this.cart_itemId[key]['price'] == newTotal, newTotal)
                    return new Promise<void>(async (resolve, reject) => {
                      if (item['specName'].indexOf('_') >= 0) {//(item['specName'].split('_')).length > 1) {
                        this.checkSpecSelling_specifyList(newTotal, item, key).then(newTotal => {
                          if (this.cart_itemId[key]['price'] == newTotal) {
                            resolve();
                          } else {
                            this.cart_itemId[key]['price'] = newTotal;
                            var body: Object = { 'price': newTotal }
                            this.fetchURL('patch', this.url + '/itemList/' + this.storeId + '/' + item['itemKey'], body)
                              .then(data => {
                                // this.navStorage.getItem('itemList').then(data => {
                                //   data[key]['price'] = newTotal;
                                //   this.navStorage.setItem('itemList', data).then(res => {
                                //     console.log(JSON.stringify(res));//console.log('itemList', data);//
                                //   })
                                // })
                                resolve();
                              }).catch(e => { console.log('httpClient_error', e); });
                          }
                        });
                      } else {
                        if (this.cart_itemId[key]['price'] == newTotal) {
                          resolve();
                        } else {
                          this.cart_itemId[key]['price'] = newTotal;
                          var body: Object = { 'price': newTotal }
                          this.fetchURL('patch', this.url + '/itemList/' + this.storeId + '/' + item['itemKey'], body)
                            .then(data => {
                              // this.navStorage.getItem('itemList').then(data => {
                              //   data[key]['price'] = newTotal;
                              //   this.navStorage.setItem('itemList', data).then(res => {
                              //     console.log(JSON.stringify(res));//console.log('itemList', data);//
                              //   })
                              // })
                              resolve();
                            }).catch(e => { console.log('httpClient_error', e); });
                        }
                      }
                    });
                  }).then(() => {
                    console.log('sumUpTotal', item['prodName']);
                    this.sumUpTotal();
                  });
              }
            }
            let hasStopSelling = Object.values(this.cart_itemId).some(cart => {
              console.log(cart);//function(v,i,a){
              return (cart.hasOwnProperty('stopSelling') && cart['stopSelling'] == 1);
            });
            console.log(hasStopSelling);
            if (hasStopSelling) {
              this.presentToast('請移除已停賣商品');
              this.changeRef.detectChanges();
              if (this.cartCard) { } else { this.presentCart(); }
            } else {
              console.log(this.cart_itemId);
              this.goToCheckOut();//this.updateDatetime();
            }
            this.loading.dismiss().then(res => { /*console.log(res);*/ }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
          } else {
            this.loading.dismiss().then(res => { this.presentToast('購物車沒有商品'); }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
          }
        } else {
          this.loading.dismiss().then(res => { this.presentToast('購物車沒有商品'); }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
        }
      }).catch(e => {
        this.loading.dismiss().then(res => { this.presentToast('網路不穩請重新嘗試') }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
      });
    }).catch(e => {
      this.loading.dismiss().then(res => { this.presentToast('網路不穩請重新嘗試') }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
    });
  }
  checkSelling_menu(item, key) {//console.log(item);
    return new Promise<void>((resolve, reject) => {
      this.fetchURL('post', this.url + '/menuList/checkSelling/' + this.storeId, { prodName: item['prodName'] })
        .then(stopProd => {
          if (stopProd[0]['count(*)']) {//console.log(key);
            this.cart_itemId[key]['stopSelling'] = 1;
            this.menuList[item['prodName']]['stopSelling'] = 1;
            this.grid_menu[item['className']][item['prodName']]['stopSelling'] = 1;
            resolve();
          } else {//console.log(stopProd[0]['count(*)']);
            resolve();
          }
        });
    });
  }
  checkSelling_prod_specify(item, key) {//console.log(item);
    //console.log(this.prod_specify)
    return new Promise<number>((resolve, reject) => {
      //console.log(item['specName'].indexOf('_'), Boolean(item['specName'].indexOf('_')));
      let spec;
      if (item['specName'].indexOf('_') >= 0) {
        spec = (item['specName']).substring(0, item['specName'].indexOf('_'));
      } else {
        spec = item['specName'];
      }
      //console.log(spec);
      this.fetchURL('post', this.url + '/prod_specify/checkSelling/' + this.storeId,
        {
          prodName: item['prodName'],
          specName: spec
        }).then(stopProd => {
          if (stopProd[0]['count(*)']) {//console.log(key);
            this.cart_itemId[key]['stopSelling'] = 1;
            this.prod_specify[item['prodName']][spec]['stopSelling'] = 1;
          } else {//console.log(stopProd[0]['count(*)']);
          }
        }).then(() => {
          let newTotal = 0;
          this.fetchURL('post', this.url + '/prod_specify/prodPrice/' + this.storeId,
            {
              prodName: item['prodName'],
              specName: spec
            }).then(price => {
              // console.log(item['prodName'], [spec], price[0]['price'])
              newTotal = this.prod_specify[item['prodName']][spec]['price'];
              if (this.prod_specify[item['prodName']][spec]['price'] == price[0]['price']) {
              } else {
                this.prod_specify[item['prodName']][spec]['price'] = price[0]['price'];
                // this.sumUpTotal();
              }
              // console.log('prod_specify_prodPrice', newTotal)
              resolve(newTotal);
            });


        });
    });
  }
  checkSpecSelling_specifyList(newTotal, item, i) {//console.log(item);
    //console.log(this.specifyList)
    return new Promise<void>(async (resolve, reject) => {
      let specList = ((item['specName']).split('_')).splice(1);//console.log('specList', specList);
      for (const key in specList) {
        const specItem = specList[key];
        await this.fetchURL('post', this.url + '/specifyList/checkSelling/' + this.storeId,
          {
            specName: specItem
          }).then(stopProd => {
            if (stopProd[0]['count(*)']) {//console.log(key);
              this.cart_itemId[i]['stopSelling'] = 1;
              this.specifyList[specItem]['stopSelling'] = 1;
            } else {//console.log(stopProd[0]['count(*)']);
            }
          }).then(async () => {//console.log(specItem);
            await this.fetchURL('post', this.url + '/specifyList/prodPrice/' + this.storeId,
              {
                specName: specItem
              }).then(price => {//console.log(this.cart_itemId[i]['price'], this.specifyList[specItem]['price']);
                if (this.specifyList[specItem]['price'] == price[0]['price']) {
                } else {
                  this.specifyList[specItem]['price'] = price[0]['price'];
                  // patchSpec = true;
                }
                // 600+100+0
                newTotal += price[0]['price']; console.log(price[0]['price'], '+=', newTotal)
              });
          })
      }
      resolve(newTotal);//console.log('for end', newTotal);
    });
  }

  copy() {
    console.log(this.shopUrl);
    var clipboard = new ClipboardJS('.btn');
    this.presentLoading(1200).then(res => { this.presentToast('成功複製') });
  }
  copy1() {
    var clipboard = new ClipboardJS('.btn');
    this.presentLoading(1200).then(res => { this.presentToast('成功複製') });
  }
  bigger() {
    const canvas = document.querySelector("canvas") as HTMLCanvasElement;
    canvas.style.width = "300px";
    canvas.style.height = "300px";
  }
  imgURL;
  getImage(): void {
    const canvas = document.querySelector("canvas") as HTMLCanvasElement;
    //canvas.width = 300; canvas.height = 300;
    this.imgURL = canvas.toDataURL("image/jpeg").toString();
    console.log(this.imgURL);
  }

  //====================================fetchURL====================================================
  fetchURL(method: string, path: string, body: Object) {
    return new Promise<Object>((resolve, reject) => {
      this.fetch.fetchURL(method, path, body)
        .then(res => resolve(res)).catch(error => reject(error));
    });
    // var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
    // var option = { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) };
    // var proxy = '';//'https://cors-anywhere.herokuapp.com/';
    // if (method == 'get') {
    //   return new Promise<Object>((resolve, reject) => {
    //     this.httpClient.get(proxy + path)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
    //       .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
    //     // this.http.get(path, {}, headers).then(res => { resolve(res.data); })
    //   });
    // } else if (method == 'post') {
    //   return new Promise<Object>((resolve, reject) => {
    //     this.httpClient.post(proxy + path, body, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
    //       .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
    //     // this.http.post(path, body, headers).then(res => { resolve(res.data); })
    //   });
    // } else if (method == 'patch') {
    //   return new Promise<Object>((resolve, reject) => {
    //     this.httpClient.patch(proxy + path, body, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
    //       .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
    //     // this.http.patch(path, body, headers).then(res => { resolve(res.data); })
    //   });
    // } else if (method == 'delete') {
    //   return new Promise<Object>((resolve, reject) => {
    //     this.httpClient.delete(proxy + path, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
    //       .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
    //     // this.http.delete(path, {}, headers).then(res => { resolve(res.data); })
    //   });
    // } else { alert('method不屬於其中'); }
    // // if (method == 'get') {
    // //   return new Promise<Object>((resolve, reject) => {
    // //     this.http.get(path, {}, headers).then(res => { resolve(res.data); })
    // //   });
    // // } else if (method == 'post') {
    // //   return new Promise<Object>((resolve, reject) => {
    // //     // this.httpClient.post(proxy + path, body, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
    // //     //   .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
    // //     this.http.post(path, body, headers).then(res => { resolve(res.data); })
    // //   });
    // // } else if (method == 'patch') {
    // //   return new Promise<Object>((resolve, reject) => {
    // //     // this.httpClient.patch(proxy + path, body, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
    // //     //   .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
    // //     this.http.patch(path, body, headers).then(res => { resolve(res.data); })
    // //   });
    // // } else if (method == 'delete') {
    // //   return new Promise<Object>((resolve, reject) => {
    // //     // this.httpClient.delete(proxy + path, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
    // //     //   .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
    // //     this.http.delete(path, {}, headers).then(res => { resolve(res.data); })
    // //   });
    // // } else { alert('method不屬於其中'); }
  }
  //================================================================

  ionBackdropTap(e) {
    this.cartCard = false;
    this.addToCart = false;
    this.tableCard = false;
    this.QRCard = false;
    this.shareCard = false;
    this.shopInfoCard = false;
    this.discountCard = false;
    this.deliveryCard = false;
    this.newProdCard = false;
    this.cardType = false;
    this.barBtn = '';
    //e.target.style.background = '#000';
    //console.log(e, e.target.style.background);
  }
  /*
  inputShopUrl;
  presentQRCard() {
    if (this.QRCard) {
      this.QRCard = false;
    } else {
      this.shopurl = 'https://www.freeshops.co/menu/' + this.storeId;
      this.inputShopUrl = this.shopUrl;
      this.QRCard = true;
    }
  }
  */
  showNotification() {
    this.localNotifications.schedule({
      id: 1,
      text: '新訂單',
      sound: 'file://sound.mp3',
      data: { secret: 'key_data' }
    });
  }

  async updateApp() {
    const alert = await this.alertController.create({
      header: '有新版本請更新',
      backdropDismiss: false
    });
    await alert.present();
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

  goToLogin() {
    this.router.navigateByUrl('/login');
    this.cartCard = false;
  }
  goToLINE() {
    this.platform.ready().then(() => {
      console.log('goToLINE', 'https://line.me/ti/g/XoTKNh8RUO');
      this.iab.create('http://line.me/ti/g/XoTKNh8RUO');
    });
  }

  goToStore() {
    this.router.navigateByUrl('/tabs/(store:store)');

  }
  goToCheckOut() {
    console.log('goToCheckOut');
    this.router.navigateByUrl('/checkOut_store');
    this.cartCard = false;
    // this.navStorage.setItem('itemList', this.cart_itemId).then(() => {
    //   this.navStorage.getItem('itemList').then(data => {
    //     console.log('navStorage,getItem_itemList', this.cart_itemId);
    //   });
    // });

    this.navStorage.setItem('shopInfo', {
      storeId: this.storeId,
      nowUser: this.storeId,
      shopName: this.shopName,
      className: this.className,
      lastPage: 'menu',
      status: 'logged_in',
      identity: 'store'
    });
  }

  goToAddressList() {
    // var DBcart_store = this.userId + '/cart/' + this.storeId + '/other';
    //  this.afDB.list(DBcart_store).set('mealStyle', this.mealStyle);
    //  this.afDB.list(this.userId).set('upperLayer', 'menuPage');
    var path = this.url + '/cart/' + this.storeId + '/' + this.orderkey;
    this.fetchURL('patch', path, { mealStyle: this.mealStyle })
      .then(res => {
        this.router.navigateByUrl('/addressList');
      }).catch(e => { console.log('httpClient_error', e); });
  }

  ionViewWillEnter() {
    this.cartCard = false;
    console.log('ionViewWillEnter');
  }
  ionViewDidEnter() { console.log('ionViewDidEnter'); }

  ionViewWillLeave() {
    this.DB_menuList;
    this.grid_menu = {};
    this.menuList = {};
    this.menuClass = {};
    this.specifyList = {};
    this.speClassList = {}
    this.prod_speClass = {};
    this.prod_specify = {}
    this.ionBackdropTap(false);
    console.log('menu_ionViewWillLeave');
  }
  ionViewDidLeave() { console.log('ionViewDidLeave'); }
  ngOnDestroy() {
    this.DB_menuList;
    this.grid_menu = {};
    this.menuList = {};
    this.menuClass = {};
    this.specifyList = {};
    this.speClassList = {}
    this.prod_speClass = {};
    this.prod_specify = {}
    this.subscription.unsubscribe();
    console.log('ngOnDestroy');
  }

  //================================================================
  /*  async datetimePicker() {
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
          { name: 'space', options: [{ text: '', value: '' }] }, { name: 'mons', options: mon }, { name: 'days', options: day, selectedIndex: parseInt(now.format('DD')) - 1 }, { name: 'hours', options: hour, selectedIndex: parseInt(now.format('HH')) - 8 },
          { name: 'space', options: [{ text: ':', value: '' }] }, { name: 'mins', options: min }, { name: 'space', options: [{ text: '', value: '' }] }
        ], buttons: [{
          text: '取消', handler: () => {
            this.showDate = '立即出餐';
            var nowDate = moment().format('YYYY-MM-DDTHH:mm:ss');
            this.setDateTime(nowDate);
          }
        }, {
          text: '確定', handler: data => {
            var nowTime = moment().format('YYYYMMDDHHmmss');// console.log(parseInt(nowDate.substring(0, 4) + data.mons.value + data.days.value + data.hours.value + data.mins.value));
  
            if (parseInt(nowTime.substring(0, 4) + data.mons.value + data.days.value + data.hours.value + data.mins.value) < parseInt(nowTime)) {
              this.presentToast('時間已過，更改為「立即出餐」');
              this.showDate = '立即出餐';
              this.setDateTime(nowTime);
            } else {
              this.showDate = data.mons.value + '月' + data.days.value + '日 , ' + data.hours.value + ':' + data.mins.value;
  
              this.setDateTime(nowTime);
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
      console.log('updateDatetime', '＿cart＿', this.cart);
      var cart = this.cart;
      if (cart && cart['date']) {
        var day: string = cart['date'];
        var time: string = cart['time'];
      } else {
        var day = moment().format('YYYYMMDD');
        var time = moment().format('HHmmss');
      }
      var nowTime = moment().format('YYYYMMDDHHmmss');
      console.log(parseInt(day + time), parseInt(nowTime));
      //console.log(this.showDate);
      if (parseInt(day + time) <= parseInt(nowTime)) {
        if (this.showDate != '立即出餐') {
          this.presentToast('updateDatetime,時間已過，更改為「立即出餐」');
        }
        this.showDate = '立即出餐';
        this.setDateTime(nowTime);
      } else {
        var updateDay = moment(day);
        var updateTime = moment(time);
        this.showDate = updateDay.format('MM') + '月' + updateDay.format('DD') + '日 ,' + updateTime.format('HH') + ':' + updateTime.format('mm');
        console.log('updateDatetime,預訂取餐');
      }
    }
    formatDate(date: string) {
      //2021 04 27 14 11 28 //moment("2014-02-27T10:00:00");
      var newDate = date.substring(0, 4) + '-' + date.substring(4, 6) + '-' + date.substring(6, 8) + 'T' + date.substring(8, 10) + ':' + date.substring(10, 12) + ':' + date.substring(12);
      return newDate;
    }
  
  
    setDateTime(nowDate) {
      console.log(nowDate);
      var dateTime = this.formatDate(nowDate);
      console.log(this.cartTotal, 'cart', this.cart);
      this.checkOrderkey().then(orderkey => {
        var body: Object = {
          'storeId': this.storeId,
          'orderkey': orderkey,
          'mealStyle': this.mealStyle,
          'date': moment(dateTime).format('YYYY-MM-DD'),
          'date_': moment(dateTime).format('YYYY-MM-DD'),
          'time': moment(dateTime).format('HH:mm:ss'),
          'identity': this.storeId,
          'shopName': this.shopName
        };
        console.log(body);
        if (this.cart) {
          var path = this.url + '/cart/' + this.storeId + '/' + orderkey;
          this.fetchURL('patch', path, body)
            .then(res => {
              this.goToCheckOut();
            }).catch(e => { console.log('httpClient_error', e); });
        } else {
          //alert(Boolean(this.cart) + JSON.stringify(this.cart));
          var path = this.url + '/cart';
          this.fetchURL('post', path, body)
            .then(res => {
              this.goToCheckOut();
            }).catch(e => { console.log('httpClient_error', e); });
        }
      });
    }*/
}