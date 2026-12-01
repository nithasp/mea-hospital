import { Component, TemplateRef, ViewChild } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { ITabConfig } from "@shared/models/interfaces/computed/ITabConfig";
import { CommunityReportTabNameEnum } from "@shared/enums/community-report.enum";
import { CommunityHealthComponent } from "./community-health/community-health.component";
import { HealthReportComponent } from "./health-report/health-report.component";
import { CommunityHealthAccessComponent } from "./community-health-access/community-health-access.component";

@Component({
  selector: 'app-community-report',
  templateUrl: './community-report.component.html',
  styleUrls: ['./community-report.component.scss'],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})

export class CommunityReportComponent {
	@ViewChild("tab1") tab1TemplateRef: TemplateRef<any>;
	@ViewChild("tab2") tab2TemplateRef: TemplateRef<any>;

  listingTabs: ITabConfig<CommunityReportTabNameEnum>[] = [
		{
			tabName: CommunityReportTabNameEnum.COMMUNITY_HEALTH,
			count: 0,
			icon: "placeholder",
			path: "./community-health"
		},
		{
			tabName: CommunityReportTabNameEnum.HEALTH_REPORT,
			count: 0,
			icon: "placeholder",
			path: "./health-report"
		},
    {
			tabName: CommunityReportTabNameEnum.ACCESS,
			count: 0,
			icon: "placeholder",
			path: "./access"
		}
	];

	componentRef: CommunityHealthComponent | HealthReportComponent | CommunityHealthAccessComponent;

	activateRouteHandler(event: any) {
		this.componentRef = event;
	}
}
