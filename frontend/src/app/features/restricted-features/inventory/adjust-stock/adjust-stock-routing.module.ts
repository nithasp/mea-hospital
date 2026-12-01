import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from '@shared/constants/menu-routes';
import { ngxPermissionsGuard } from 'ngx-permissions';
import { AdjustItemsListComponent } from './adjust-items-list/adjust-items-list.component';
import { AdjustStockComponent } from './adjust-stock.component';

const routes: Routes = [
  {
    path: "",
    component: AdjustStockComponent,
    canActivate: [ngxPermissionsGuard],
    data: {
      permissions: {
        only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].INVENTORY_ADJUST_STOCK,
        redirectTo: FORBIDDEN_URL
      }
    },
    children: [
      {
        path: "",
        component: AdjustItemsListComponent,
        canActivate: [ngxPermissionsGuard],
        data: {
          writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].INVENTORY_ADJUST_STOCK,
        }
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdjustStockRoutingModule { }
