import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CommitteeTeamComponent } from './committee-team/committee-team.component';
import { CommitteeMemberComponent } from './committee-member/committee-member.component';
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from '@shared/constants/menu-routes';
import { ngxPermissionsGuard } from 'ngx-permissions';
import { ApprovalCommitteeLayoutComponent } from './approval-committee-layout/approval-committee-layout.component';

const routes: Routes = [
	{
		path: "",
		component: ApprovalCommitteeLayoutComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventoryMaster].APPROVAL_COMMITTEE,
				redirectTo: FORBIDDEN_URL
			}
		},
		children: [
      {
				path: "",
				pathMatch: "full",
				redirectTo: "committee-team"
			},
      {
				path: "committee-team",
				component: CommitteeTeamComponent,
				/* canDeactivate: [ConfirmationGuard] */
			},
      {
				path: "committee-member",
				component: CommitteeMemberComponent,
				/* canDeactivate: [ConfirmationGuard] */
			}
		]
	},
	{
		path: "**",
		redirectTo: ""
	}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ApprovalCommitteeRoutingModule { }
