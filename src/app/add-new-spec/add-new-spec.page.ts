import { Component, OnInit } from '@angular/core';
import { AlertController } from '@ionic/angular';
import { AngularFireDatabase } from '@angular/fire/database';
import { Observable } from 'rxjs/Observable';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-add-new-spec',
  templateUrl: './add-new-spec.page.html',
  styleUrls: ['./add-new-spec.page.scss'],
})
export class AddNewSpecPage implements OnInit {

  specName: string;
  price: number;
  menuClass: Observable<any[]>;
  menuList: Observable<any[]>;

  itemName: string;
  className: string;


  constructor(public alertController: AlertController, private afDB: AngularFireDatabase
    , private route: ActivatedRoute, private router: Router) {
    this.menuClass = afDB.list('menuClass').valueChanges();
    this.menuList = afDB.list('menuList').valueChanges();
  }

  ngOnInit() {
    this.className = this.route.snapshot.paramMap.get('className');
    //this.itemName = this.route.snapshot.paramMap.get('itemName');
  }


  backTo() {
    this.router.navigateByUrl('/addNewProduct/' + this.className);
  }
  async addSpec() {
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
          placeholder: '40'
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
            this.afDB.list('menuList/' + this.className + '/' + this.itemName + '/specify').set(data.specName, data.price);
          }
        }
      ]
    });

    await alert.present();
  }

  addSpeClass() {

  }
}
