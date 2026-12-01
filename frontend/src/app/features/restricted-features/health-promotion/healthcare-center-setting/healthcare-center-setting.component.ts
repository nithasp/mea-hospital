import { Component, TemplateRef, ViewChild } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { ITabConfig } from "@shared/models/interfaces/computed/ITabConfig";
import { HealthcareCenterSettingTabNameEnum } from "@shared/enums/healthcare-center-setting.enum";
import { ManageUserComponent } from "./manage-user/manage-user.component";
import { ManageMemberLevelComponent } from "./manage-member-level/manage-member-level.component";
import { ExchangeManagementComponent } from "./exchange-management/exchange-management.component";

@Component({
  selector: 'app-healthcare-center-setting',
  templateUrl: './healthcare-center-setting.component.html',
  styleUrls: ['./healthcare-center-setting.component.scss'],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})

export class HealthcareCenterSettingComponent {
  @ViewChild("tab1") tab1TemplateRef: TemplateRef<any>;
	@ViewChild("tab2") tab2TemplateRef: TemplateRef<any>;
  @ViewChild("tab3") tab3TemplateRef: TemplateRef<any>;

  listingTabs: ITabConfig<HealthcareCenterSettingTabNameEnum>[] = [
		{
			tabName: HealthcareCenterSettingTabNameEnum.MANAGE_MEMBER_LEVEL,
			count: 0,
			icon: "placeholder",
			path: "./manage-member-level"
		},
		{
			tabName: HealthcareCenterSettingTabNameEnum.MANAGE_USER,
			count: 0,
			icon: "placeholder",
			path: "./manage-user"
		},
    {
			tabName: HealthcareCenterSettingTabNameEnum.EXCHANGE_MANAGEMENT,
			count: 0,
			icon: "placeholder",
			path: "./exchange-management"
		}
	];

	componentRef: ManageMemberLevelComponent | ManageUserComponent | ExchangeManagementComponent;

	activateRouteHandler(event: any) {
		this.componentRef = event;
	}
}
