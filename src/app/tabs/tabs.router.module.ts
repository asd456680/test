import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { TabsPage } from './tabs.page';


import { MenuPage } from '../menu/menu.page';
import { ReportPage } from '../report/report.page';
import { StorePage } from '../store/store.page';
import { OrderListPage } from '../order-list/order-list.page';
import { ShopListPage } from '../shop-list/shop-list.page';
import { CartListPage } from '../cart-list/cart-list.page';


const routes: Routes = [
  {
    path: 'tabs',
    component: TabsPage,//loadChildren: './tabs/tabs.module#TabsPageModule',
    children: [
      { path: '', redirectTo: '/tabs/(orderList:orderList)', pathMatch: 'full', },
      // { path: '', redirectTo: '/testC', pathMatch: 'full', },
      {
        path: 'menu',
        outlet: 'menu', component: MenuPage
        //,children: [{ path: '', loadChildren: './menu/menu.module#MenuPageModule' }]
      },
      {
        path: 'orderList',
        outlet: 'orderList', component: OrderListPage
        //,children: [{ path: '', loadChildren: './orderList/orderList.module#OrderListPageModule' }]
      },
      {
        path: 'report',
        outlet: 'report', component: ReportPage
        //,children: [{ path: '', loadChildren: './report/report.module#ReportPageModule' }]
      },
     /* {
        path: 'person',
        outlet: 'person', component: PersonPage
        //,children: [{ path: '', loadChildren: './person/person.module#PersonPageModule'}]
      },*/
      {
        path: 'store',
        outlet: 'store', component: StorePage
        //,children: [{ path: '', loadChildren: './store/store.module#StorePageModule' }]
      },
      {
        path: 'shopList',
        outlet: 'shopList', component: ShopListPage
        //,children: [{ path: '', loadChildren: './store/store.module#StorePageModule' }]
      },
      {
        path: 'cartList',
        outlet: 'cartList', component: CartListPage
        //,children: [{ path: '', loadChildren: './store/store.module#StorePageModule' }]
      }
    ]
  },
  {
    path: '',
    redirectTo: '/tabs/(orderList:orderList)',
    // redirectTo: '/testC',
    pathMatch: 'full'
  }
];


@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TabsPageRoutingModule { }
