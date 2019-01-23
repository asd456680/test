import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { AngularFireDatabase } from '@angular/fire/database';


@Component({
  selector: 'app-go-to-spec',
  templateUrl: './go-to-spec.page.html',
  styleUrls: ['./go-to-spec.page.scss'],
})
export class GoToSpecPage implements OnInit {

  itemName: string;
  className: string;
  itemSpeClass: string;
  specName: string;
  price: number;



  constructor(private route: ActivatedRoute, private router: Router
    , public alertController: AlertController, private afDB: AngularFireDatabase) { }

  ngOnInit() {

  }
  ionViewWillEnter() {
    this.className = this.route.snapshot.paramMap.get('className');
    this.itemName = this.route.snapshot.paramMap.get('itemName');
    this.itemSpeClass = this.route.snapshot.paramMap.get('itemSpeClass');
    //this.addSpec(this.itemSpeClass);
  }


  addSpec() {
    var itemSpeClass = this.itemSpeClass;
    this.afDB.list('menuList/' + this.className + '/' + this.itemName + '/specify/' + itemSpeClass + '/' + this.specName).set('price', this.price);
    this.afDB.list('menuList/' + this.className + '/' + this.itemName + '/specify/' + itemSpeClass + '/' + this.specName).set('speClass', itemSpeClass);
    this.afDB.list('menuList/' + this.className + '/' + this.itemName + '/specify/' + itemSpeClass + '/' + this.specName).set('specName', this.specName);
    //this.navCtrl.navigateRoot(this.navCtrl.getActive().component);

    this.router.navigateByUrl('/addNewSpec/' + this.className + '/' + this.itemName);

  }




  async addSpec11(itemSpeClass) {
    console.log("itemSpeClass", itemSpeClass);
    const alert = await this.alertController.create({
      header: '新增規格',
      inputs: [
        {
          name: 'specName',
          type: 'text',
          placeholder: '大杯'
        },
        {
          name: 'price',
          type: 'number',
          placeholder: '價格'
        },
      ],
      buttons: [
        {
          text: '取消',
          role: 'cancel',
          cssClass: 'secondary',
          handler: () => {
            console.log('Confirm Cancel');
          }
        }, {
          text: '確定',
          handler: data => {
            this.afDB.list('menuList/' + this.className + '/' + this.itemName + '/specify/' + itemSpeClass + '/' + data.specName).set('price', data.price);
            this.afDB.list('menuList/' + this.className + '/' + this.itemName + '/specify/' + itemSpeClass + '/' + data.specName).set('speClass', itemSpeClass);
            this.afDB.list('menuList/' + this.className + '/' + this.itemName + '/specify/' + itemSpeClass + '/' + data.specName).set('specName', data.specName);
            //this.navCtrl.navigateRoot(this.navCtrl.getActive().component);

            this.router.navigateByUrl('/addNewSpec/' + this.className + '/' + this.itemName);

            //this.doRefresh(event);
          }
        }
      ]
    });
    await alert.present();

  }

}
