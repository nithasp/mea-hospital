import { tap } from "rxjs";
import { CommonModule } from "@angular/common";
import { Component } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { HealthCareWrapperService } from "../../../services/wrapper/health-care-wrapper.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CustomBaseComponent } from "src/app/features/restricted-features/setting/core/components/base/custom-base.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { ITopFiveSeason } from "../../../interfaces/http/ITopFiveSeason";
import { MatTooltipModule } from "@angular/material/tooltip";
@Component({
	selector: "app-mission-chart",
	templateUrl: "./mission-chart.component.html",
	styleUrls: ["./mission-chart.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "cms" }],
	standalone: true,
	imports: [CommonModule, TranslocoModule, MatTooltipModule, TextInfoComponent]
})
export class MissionChartComponent extends CustomBaseComponent {
	isLoading: boolean = false;

	missionData: ITopFiveSeason[] = [];

	constructor(private healthCareWrapperService: HealthCareWrapperService, private utilityService: UtilityService) {
		super();
	}

	ngOnInit() {
		this.getTopFiveSeasonData();
	}

	getTopFiveSeasonData() {
		this.isLoading = true;
		this.unsubscribeSubscriptionList();
		this.subscriptionList = this.healthCareWrapperService
			.getTopFiveSeason()
			.pipe(this.pickFirstOrUntil())
			.pipe(
				tap({
					finalize: () => (this.isLoading = false)
				})
			)
			.subscribe({
				next: response => {
					this.missionData = response;
          this.missionData.sort((a,b) => b.total - a.total);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
