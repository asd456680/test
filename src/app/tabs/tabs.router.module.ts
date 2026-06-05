import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { TabsPage } from './tabs.page';
import { MenuPage } from '../menu/menu.page';
import { ReportPage } from '../report/report.page';
import { StorePage } from '../store/store.page';
import { OrderListPage } from '../order-list/order-list.page';

const routes: Routes = [
  {
    path: 'tabs',
    component: TabsPage,
    children: [
      { path: 'orderList', component: OrderListPage },
      { path: 'menu', component: MenuPage },
      { path: 'report', component: ReportPage },
      { path: 'store', component: StorePage },
      { path: '', redirectTo: 'orderList', pathMatch: 'full' }
    ]
  },
  {
    path: '',
    redirectTo: '/tabs/orderList',
    pathMatch: 'full'
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TabsPageRoutingModule { }
