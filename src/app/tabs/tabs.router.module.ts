import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { TabsPage } from './tabs.page';


import { MenuPage } from '../menu/menu.page';
import { ReportPage } from '../report/report.page';
import { PersonPage } from '../person/person.page';
import { AccountPage } from '../account/account.page';
import { OrderListPage } from '../order-list/order-list.page';


const routes: Routes = [
  {
    path: 'tabs',
    component: TabsPage,
    children: [
      {
        path: '',
        redirectTo: '/tabs/(menu:menu)',
        pathMatch: 'full',
      },
      {
        path: 'menu',
        outlet: 'menu',
        component: MenuPage
      },
      {
        path: 'orderList',
        outlet: 'orderList',
        component: OrderListPage
      },
      {
        path: 'report',
        outlet: 'report',
        component: ReportPage
      },
      {
        path: 'person',
        outlet: 'person',
        component: PersonPage
      },
      {
        path: 'account',
        outlet: 'account',
        component: AccountPage
      }
    ]
  },
  {
    path: '',
    redirectTo: '/tabs/(menu:menu)',
    pathMatch: 'full'
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TabsPageRoutingModule { }
