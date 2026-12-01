import { Component, EventEmitter, Input, OnInit, Output, TemplateRef, ViewChild } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { RewardDeliveryViewModel } from "../../core/views/rewardDelivery.view";
import { IEmployeeHealth } from "../../core/interfaces/http/IEmployee";

@Component({
  selector: 'app-health-information-tab-view',
  templateUrl: './health-information-tab-view.component.html',
  styleUrls: ['./health-information-tab-view.component.scss'],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})

export class HealthInformationTabViewComponent extends BaseComponent implements OnInit {
	@Input() healthData: IEmployeeHealth[] = [];;
	@Input() isViewMode: boolean = false;
	@Output() setIndexDeleteReward = new EventEmitter<number>();
	@Output() sethealthData: EventEmitter<{
		index: number;
		data: any;
	}> = new EventEmitter<{ index: number; data: any }>();
	@ViewChild("action") action: TemplateRef<any>;
	isLoading = false;
	columns: any = [];
	rewardDeliveryOptions: AutoCompleteOption<RewardDeliveryViewModel>[];

	constructor(
		private translocoService: TranslocoService
	) {
		super();
	}

	ngOnInit() {
		this.setTableConfig();
	}

	private setTableConfig() {
		const columnTable = [
			{
				columnLabel: this.translocoService.selectTranslate("Number", {}, "healthPromotion"),
				valueFieldPath: ["index"],
				fieldId: "index"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Title", {}, "healthPromotion"),
				valueFieldPath: ["title_th"],
				fieldId: "title_th"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Amount", {}, "healthPromotion"),
				valueFieldPath: ["amount"],
				fieldId: "amount"
			},
			{
				columnLabel: this.translocoService.selectTranslate("unit", {}, "healthPromotion"),
				valueFieldPath: ["unit_th"],
				fieldId: "unit_th"
			},
			{
				columnLabel: this.translocoService.selectTranslate("note", {}, "healthPromotion"),
				valueFieldPath: ["detail"],
				fieldId: "detail"
			},
		];

		if (this.isViewMode) {
			columnTable.splice(columnTable.length - 1, 1);
		}
		this.columns = columnTable;
	}
}
