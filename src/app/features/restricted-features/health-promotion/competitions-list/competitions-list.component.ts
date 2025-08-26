import { Component, TemplateRef, ViewChild } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { HealthTabNameEnum } from "@shared/enums/health-promotion.enum";
import { ITabConfig } from "@shared/models/interfaces/computed/ITabConfig";

import { CustomBaseComponent } from "../../setting/core/components/base/custom-base.component";
import { HealthMissionListComponent } from "../competitions-list/health-mission-list/health-mission-list.component";
import { HealthSeasonListComponent } from "../competitions-list/health-season-list/health-season-list.component";

@Component({
	selector: "app-competitions-list",
	templateUrl: "./competitions-list.component.html",
	styleUrls: ["./competitions-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})
export class CompetitionsListComponent extends CustomBaseComponent {
	@ViewChild("actionTemplate") actionTemplate!: TemplateRef<any>;
	@ViewChild("forwardingPersonTemplate") forwardingPersonTemplate!: TemplateRef<any>;
	@ViewChild("tab1") tab1TemplateRef: TemplateRef<any>;
	@ViewChild("tab2") tab2TemplateRef: TemplateRef<any>;

	listingTabs: ITabConfig<HealthTabNameEnum>[] = [
		{
			tabName: HealthTabNameEnum.HEALTH_SEASON,
			count: 0,
			icon: "all-patient",
			path: "./health-season"
		},
		{
			tabName: HealthTabNameEnum.HEALTH_MISSIONS,
			count: 0,
			icon: "appointment",
			path: "./health-mission"
		}
	];

	componentRef: HealthMissionListComponent | HealthSeasonListComponent;

	activateRouteHandler(event: any) {
		this.componentRef = event;
	}
}
