import { Component, OnInit } from "@angular/core";
import { CustomBaseComponent } from "src/app/features/restricted-features/setting/core/components/base/custom-base.component";
import { HealthCareWrapperService } from "../../core/services/wrapper/health-care-wrapper.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";

@Component({
	selector: "app-dashboard",
	templateUrl: "./dashboard.component.html",
	styleUrls: ["./dashboard.component.scss"]
})
export class DashboardComponent extends CustomBaseComponent implements OnInit {
	totalUser: number = 0;
	avarageBmi: string = "0";
	overweight: number = 0;
	averageHappinessScore: number = 0;

	constructor(private healthCareWrapperService: HealthCareWrapperService, private utilityService: UtilityService) {
		super();
	}

	ngOnInit() {
		this.getData();
	}

	getData() {
		this.healthCareWrapperService
			.getTotalUser()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.totalUser = response[0].total;
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});

		this.healthCareWrapperService
			.getAverageHappinessScore()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.averageHappinessScore = response[0].avg;
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});

		this.healthCareWrapperService
			.getBmi()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.avarageBmi = response.items?.averageBmi;
					this.overweight = response.items?.overWeight;
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
