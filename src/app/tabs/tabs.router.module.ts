import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { TabsPage } from './tabs.page';
import { HomePage } from '../home/home.page';
import { AboutPage } from '../about/about.page';
import { ContactPage } from '../contact/contact.page';

import { OrderPage } from '../order/order.page';
import { ReportPage } from '../report/report.page';
import { PersonPage } from '../person/person.page';
import { AccountPage } from '../account/account.page';


const routes: Routes = [
  {
    path: 'tabs',
    component: TabsPage,
    children: [
      {
        path: '',
        redirectTo: '/tabs/(order:order)',
        pathMatch: 'full',
      },
      //------------old----------------
      {
        path: 'home',
        outlet: 'home',
        component: HomePage
      },
      {
        path: 'about',
        outlet: 'about',
        component: AboutPage
      },
      {
        path: 'contact',
        outlet: 'contact',
        component: ContactPage
      },
      //------------------------------
      {
        path: 'order',
        outlet: 'order',
        component: OrderPage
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
    redirectTo: '/tabs/(order:order)',
    pathMatch: 'full'
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TabsPageRoutingModule {}
