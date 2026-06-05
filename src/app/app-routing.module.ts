import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

const routes: Routes = [
  { path: '', loadChildren: './tabs/tabs.module#TabsPageModule' },
  { path: 'report', loadChildren: './report/report.module#ReportPageModule' },
  { path: 'store', loadChildren: './store/store.module#StorePageModule' },
  { path: 'menu', loadChildren: './menu/menu.module#MenuPageModule' },
  //  { path: 'menu/:storeId', loadChildren: './menu/menu.module#MenuPageModule' },
  //{ path: 'clientLogin', loadChildren: './client-login/client-login.module#ClientLoginPageModule' },
  { path: 'addNewSpec/:className/:itemName', loadChildren: './add-new-spec/add-new-spec.module#AddNewSpecPageModule' },
  { path: 'addNewSpec/:className', loadChildren: './add-new-spec/add-new-spec.module#AddNewSpecPageModule' },
  { path: 'addNewSpec/id/:itemName', loadChildren: './add-new-spec/add-new-spec.module#AddNewSpecPageModule' },
  { path: 'addNewSpec', loadChildren: './add-new-spec/add-new-spec.module#AddNewSpecPageModule' },

  { path: 'login', loadChildren: './login/login.module#LoginPageModule' },
  { path: 'addressList', loadChildren: './address-list/address-list.module#AddressListPageModule' },
  { path: 'custAddress', loadChildren: './cust-address/cust-address.module#CustAddressPageModule' },
  { path: 'custAddress/:phone', loadChildren: './cust-address/cust-address.module#CustAddressPageModule' },
  //{ path: 'addCustAddress/:key', loadChildren: './add-cust-address/add-cust-address.module#AddCustAddressPageModule' },
  { path: 'checkOut', loadChildren: './check-out/check-out.module#CheckOutPageModule' },
  { path: 'orderList', loadChildren: './order-list/order-list.module#OrderListPageModule' },

  { path: 'orderDetail/:date/:key', loadChildren: './order-detail/order-detail.module#OrderDetailPageModule' },
  { path: 'addNewExpense', loadChildren: './add-new-expense/add-new-expense.module#AddNewExpensePageModule' },
  { path: 'addNewExpense/:date', loadChildren: './add-new-expense/add-new-expense.module#AddNewExpensePageModule' },
  { path: 'addNewExpense/:date/:key', loadChildren: './add-new-expense/add-new-expense.module#AddNewExpensePageModule' },
  { path: 'addBank/:categoryType/:pageName', loadChildren: './add-bank/add-bank.module#AddBankPageModule' },
  { path: 'analysis', loadChildren: './analysis/analysis.module#AnalysisPageModule' },
  { path: 'storeDetail/:type', loadChildren: './store-detail/store-detail.module#StoreDetailPageModule' },
  { path: 'payDetail/:categoryType/:pay', loadChildren: './pay-detail/pay-detail.module#PayDetailPageModule' },
  { path: 'register', loadChildren: './register/register.module#RegisterPageModule' },
  //{ path: 'printerDetail', loadChildren: './printer-detail/printer-detail.module#PrinterDetailPageModule' },
  //{ path: 'workShift', loadChildren: './work-shift/work-shift.module#WorkShiftPageModule' },
  //{ path: 'workShift/:date/:key', loadChildren: './work-shift/work-shift.module#WorkShiftPageModule' },
  { path: 'scheduleOrder', loadChildren: './schedule-order/schedule-order.module#ScheduleOrderPageModule' },
  { path: 'editSpec/:oldSpeClass/:prodName', loadChildren: './edit-spec/edit-spec.module#EditSpecPageModule' },
  { path: 'editSpec', loadChildren: './edit-spec/edit-spec.module#EditSpecPageModule' },
  { path: 'cs/:storeId', loadChildren: './show-menu/show-menu.module#ShowMenuPageModule' },
  { path: 'checkOut_store', loadChildren: './check-out-store/check-out-store.module#CheckOutStorePageModule' },
  { path: 'orderDetails/:orderkey', loadChildren: './order-details/order-details.module#OrderDetailsPageModule' },
  { path: 'order/:userId/:orderkey', loadChildren: './share-order/share-order.module#ShareOrderPageModule' },
  { path: 'brand', loadChildren: './shop-list/shop-list.module#ShopListPageModule' },
  { path: 'cartList', loadChildren: './cart-list/cart-list.module#CartListPageModule' },
  { path: 'trade', loadChildren: './trade/trade.module#TradePageModule' },
  { path: 'line', loadChildren: './line/line.module#LinePageModule' },
  { path: 'updateApp', loadChildren: './update-app/update-app.module#UpdateAppPageModule' },
  { path: 'deliverOrder', loadChildren: './deliver-order/deliver-order.module#DeliverOrderPageModule' },
  { path: 'deliReport', loadChildren: './deli-report/deli-report.module#DeliReportPageModule' },
  { path: 'identity', loadChildren: './identity/identity.module#IdentityPageModule' },

  { path: 'checkLine/:storeId/:cartTotal', loadChildren: './check-line/check-line.module#CheckLinePageModule' },
  { path: 'printSetting', loadChildren: './print-setting/print-setting.module#PrintSettingPageModule' },
  { path: 'ubersucc/:store', loadChildren: './ubersucc/ubersucc.module#UbersuccPageModule' },
  { path: 'ubersucc', loadChildren: './ubersucc/ubersucc.module#UbersuccPageModule' },
  { path: 'gemini/cs/:storeId',  loadChildren: './show-menu/show-menu.module#ShowMenuPageModule' },
  { path: 'gemi', loadChildren: './gemi/gemi.module#GemiPageModule' },

];
@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
