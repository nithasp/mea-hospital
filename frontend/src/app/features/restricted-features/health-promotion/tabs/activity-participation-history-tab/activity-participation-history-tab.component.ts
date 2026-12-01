import { Component, Input, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { HealthCareWrapperService } from "../../core/services/wrapper/health-care-wrapper.service";
import { LogRegisterListViewModel } from "../../core/views/logRegisterList.view";

@Component({
	selector: "app-activity-participation-history-tab",
	templateUrl: "./activity-participation-history-tab.component.html",
	styleUrls: ["./activity-participation-history-tab.component.scss"]
})
export class ActivityParticipationHistoryTabComponent extends BaseComponent implements OnInit {
	@ViewChild("action") action: TemplateRef<any>;
  @Input() seasonId: string | null;
	isLoading = false;
	historyList: LogRegisterListViewModel[] = [];
	columns: ITableColumn<LogRegisterListViewModel>[] = [];

	constructor(private translocoService: TranslocoService, private healthCareWrapperService: HealthCareWrapperService) {
		super();
	}

	ngOnInit() {
		this.setTableConfig();
		this.getLogRegisterList();
	}

	getLogRegisterList() {
		this.healthCareWrapperService.getLogRegisterList(this.seasonId).pipe(this.pickFirstOrUntil()).subscribe({
			next: response => {
				this.historyList = response.items.map((e, index) => ({
					...e,
					index: index + 1
				}));
			}
		});
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("Number", {}, "healthPromotion"),
				valueFieldPath: ["index"],
				fieldId: "index",
				class: "align-center"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Employee Code", {}, "healthPromotion"),
				valueFieldPath: ["employee_id"],
				fieldId: "employee_id"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Fullname", {}, "healthPromotion"),
				valueFieldPath: ["name"],
				fieldId: "name"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Departments", {}, "healthPromotion"),
				valueFieldPath: ["division"],
				fieldId: "division"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Healthy Score Amount", {}, "healthPromotion"),
				valueFieldPath: ["healthy_score"],
				fieldId: "healthy_score"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Activity Participation History", {}, "healthPromotion"),
				valueFieldPath: ["rating"],
				fieldId: "rating"
			}
		];
	}
}
