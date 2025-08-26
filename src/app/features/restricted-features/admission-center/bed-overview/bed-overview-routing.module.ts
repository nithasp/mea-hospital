import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BedOverviewLayoutComponent } from './bed-overview-layout/bed-overview-layout.component';
import { ngxPermissionsGuard } from "ngx-permissions";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { BedListComponent } from './bed-list/bed-list.component';
import { BedViewComponent } from './bed-view/bed-view.component';
import { BedListLayoutComponent } from './bed-list/bed-list-layout/bed-list-layout.component';
import { BedViewLayoutComponent } from './bed-view/bed-view-layout/bed-view-layout.component';

const routes: Routes = [
  {
		path: "",
		component: BedOverviewLayoutComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.admissionCenter].BED_OVERVIEW,
				redirectTo: FORBIDDEN_URL
			}
		},
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: "bed-list"
			},
      {
				path: "bed-list",
				component: BedListLayoutComponent,
        children: [
          {
				    path: "",
            component: BedListComponent
          },
          {
            path: "**",
            redirectTo: ""
          }
        ]
			},
      {
        path: "view-bed/:bedId",
        component: BedViewLayoutComponent,
        children: [
          {
				    path: "",
            component: BedViewComponent,
            data: { isEdit: false }
          },
          {
            path: "**",
            redirectTo: ""
          }
        ]
      }
		]
	},
  {
		path: "**",
		redirectTo: "bed-list"
	}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BedOverviewRoutingModule { }
