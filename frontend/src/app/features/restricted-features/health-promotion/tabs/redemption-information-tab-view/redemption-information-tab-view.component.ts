import { Component, EventEmitter, Input, OnInit, Output, TemplateRef, ViewChild } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { RewardDeliveryViewModel } from "../../core/views/rewardDelivery.view";
import { IEmployeeExercise, IEmployeeRedeemReward } from "../../core/interfaces/http/IEmployee";

@Component({
  selector: 'app-redemption-information-tab-view',
  templateUrl: './redemption-information-tab-view.component.html',
  styleUrls: ['./redemption-information-tab-view.component.scss'],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})

export class RedemptionInformationTabViewComponent extends BaseComponent implements OnInit {
	@Input() redeemRewardData: IEmployeeRedeemReward[] = [];
	@Input() isViewMode: boolean = false;
	@Output() setIndexDeleteReward = new EventEmitter<number>();
	@Output() setexerciseData: EventEmitter<{
		index: number;
		data: any;
	}> = new EventEmitter<{ index: number; data: any }>();
	@ViewChild("action") action: TemplateRef<any>;
	isLoading = false;
	columns: any = [];
	rewardDeliveryOptions: AutoCompleteOption<RewardDeliveryViewModel>[];

	constructor(
		private translocoService: TranslocoService,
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
				columnLabel: this.translocoService.selectTranslate("change_reward_date", {}, "healthPromotion"),
				valueFieldPath: ["change_reward_date"],
				fieldId: "change_reward_date"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Rewards", {}, "healthPromotion"),
				valueFieldPath: ["reward"],
				fieldId: "reward"
			},
			{
				columnLabel: this.translocoService.selectTranslate("MEA Coin", {}, "healthPromotion"),
				valueFieldPath: ["mea_coin"],
				fieldId: "mea_coin"
			}
		];

		if (this.isViewMode) {
			columnTable.splice(columnTable.length - 1, 1);
		}
		this.columns = columnTable;
	}
}