import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { TabsPageRoutingModule } from './tabs.router.module';

import { TabsPage } from './tabs.page';


import { MenuPageModule } from '../menu/menu.module';
import { ReportPageModule } from '../report/report.module';
import { PersonPageModule } from '../person/person.module';
import { AccountPageModule } from '../account/account.module';
import { OrderListPageModule } from '../order-list/order-list.module';




@NgModule({
  imports: [
    IonicModule,
    CommonModule,
    FormsModule,
    TabsPageRoutingModule,
    MenuPageModule, 
    ReportPageModule,
    PersonPageModule,
    AccountPageModule,
    OrderListPageModule
  ],
  declarations: [TabsPage]
})
export class TabsPageModule {}
