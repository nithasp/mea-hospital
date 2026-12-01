import { Component, OnInit } from "@angular/core";
import { Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { HealthCareWrapperService } from "../../core/services/wrapper/health-care-wrapper.service";
import { tap } from "rxjs";
import { HealthTeamLogFormModel } from "../../core/models/forms/health-team-log.form";
import { IHealthTeamLogFilters } from "../../../setting/core/interfaces/base/IFilters";

@Component({
  selector: 'app-health-team-log-tab-view',
  templateUrl: './health-team-log-tab-view.component.html',
  styleUrls: ['./health-team-log-tab-view.component.scss'],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})

export class HealthTeamLogTabViewComponent extends BaseComponent implements OnInit {
	isLoading: boolean = false;
	columns: any = [];

  dataList: HealthTeamLogFormModel[] = [];
  totalItems: number = 0;

  pageConfig: IHealthTeamLogFilters = {
		max: -1,
	};

	constructor(
		private router: Router,
		private healthCareWrapperService: HealthCareWrapperService,
		private utilityService: UtilityService,
		private translocoService: TranslocoService
	) {
		super();
	}

	ngOnInit() {
		this.setTableConfig();
		this.fetchDataList();
	}

	fetchDataList() {
    this.unsubscribeSubscriptionList();
		this.subscriptionList = this.healthCareWrapperService
			.getTeamLog(this.pageConfig)
			.pipe(this.pickFirstOrUntil())
			.pipe(
				tap({
					subscribe: () => (this.isLoading = true),
					finalize: () => (this.isLoading = false)
				})
			)
			.subscribe({
				next: response => {
					this.dataList = response.items;
					this.totalItems = response.total_record ?? 0;
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("participating_season", {}, "healthPromotion"),
				valueFieldPath: ["name"],
				fieldId: "name",
        width: "400px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("rank", {}, "healthPromotion"),
				valueFieldPath: ["rank"],
				fieldId: "rank"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Number of Participants", {}, "healthPromotion"),
				valueFieldPath: ["total"],
				fieldId: "total"
			},
			{
				columnLabel: this.translocoService.selectTranslate("healthy_score", {}, "healthPromotion"),
				valueFieldPath: ["healthy_score"],
				fieldId: "healthy_score"
			}
		];
	}
}