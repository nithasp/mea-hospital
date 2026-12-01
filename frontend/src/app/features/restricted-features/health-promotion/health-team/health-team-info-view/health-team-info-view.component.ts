import { AfterViewInit, Component } from "@angular/core";
import { Router } from "@angular/router";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { HealthTeamTabNameEnum } from "@shared/enums/health-team.enum";

@Component({
  selector: 'app-health-team-info-view',
  templateUrl: './health-team-info-view.component.html',
  styleUrls: ['./health-team-info-view.component.scss'],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})

export class HealthTeamInfoViewComponent extends BaseComponent implements AfterViewInit {
	listTab: any[] = [];

	activeTab: HealthTeamTabNameEnum = HealthTeamTabNameEnum.DETAIL;
  prevActiveTab: HealthTeamTabNameEnum = HealthTeamTabNameEnum.DETAIL;
	healthTeamTabNameEnum = HealthTeamTabNameEnum;

	constructor(
		private router: Router
	) {
		super();
	}

	ngAfterViewInit() {
		this.listTab = [
			{
				key: HealthTeamTabNameEnum.DETAIL,
				name: "Detail"
			},
			{
				key: HealthTeamTabNameEnum.ACTIVITY_PARTICIPATION_HISTORY,
				name: "Activity Participation History"
			}
		];
	}

	handleClickTab(key: HealthTeamTabNameEnum) {
		this.activeTab = key;
	}

	handleClickBack() {
		this.router.navigate(["/health-promotion/health-team"]);
	}
}
