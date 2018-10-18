import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { TabsPageRoutingModule } from './tabs.router.module';

import { TabsPage } from './tabs.page';
import { ContactPageModule } from '../contact/contact.module';
import { AboutPageModule } from '../about/about.module';
import { HomePageModule } from '../home/home.module';

import { OrderPageModule } from '../order/order.module';
import { ReportPageModule } from '../report/report.module';
import { PersonPageModule } from '../person/person.module';
import { AccountPageModule } from '../account/account.module';




@NgModule({
  imports: [
    IonicModule,
    CommonModule,
    FormsModule,
    TabsPageRoutingModule,

    HomePageModule,
    AboutPageModule,
    ContactPageModule,

    OrderPageModule, 
    ReportPageModule,
    PersonPageModule,
    AccountPageModule,
  ],
  declarations: [TabsPage]
})
export class TabsPageModule {}
