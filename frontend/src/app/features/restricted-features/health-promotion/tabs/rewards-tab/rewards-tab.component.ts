import { of } from "rxjs";

import { Component, EventEmitter, Input, OnInit, Output, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MODAL_WIDTH } from "@shared/constants/utility";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { HealthCareWrapperService } from "../../core/services/wrapper/health-care-wrapper.service";
import { RewardDeliveryViewModel } from "../../core/views/rewardDelivery.view";
import { SelectHealthRewardModalComponent } from "../../modals/select-health-reward-modal/select-health-reward-modal.component";

@Component({
	selector: "app-rewards-tab",
	templateUrl: "./rewards-tab.component.html",
	styleUrls: ["./rewards-tab.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})
export class RewardsTabComponent extends BaseComponent implements OnInit {
	@Input() rewardList: any;
	@Input() isViewMode: boolean = false;
	@Output() setIndexDeleteReward = new EventEmitter<number>();
	@Output() setRewardList: EventEmitter<{
		index: number;
		data: any;
	}> = new EventEmitter<{ index: number; data: any }>();
	@ViewChild("action") action: TemplateRef<any>;
	isLoading = false;
	columns: any = [];
	rewardDeliveryOptions: AutoCompleteOption<RewardDeliveryViewModel>[];

	constructor(
		private translocoService: TranslocoService,
		private matDialog: MatDialog,
		private healthCareWrapperService: HealthCareWrapperService,
    private utilityService: UtilityService,
	) {
		super();
	}

	ngOnInit() {
		this.setTableConfig();
		this.fetchSearchRewardDelivery();
	}

	fetchSearchRewardDelivery() {
		this.healthCareWrapperService.searchRewardDelivery().pipe(this.pickFirstOrUntil()).subscribe({
			next: response => {
				this.rewardDeliveryOptions = response.items.map(data =>
					AutoCompleteOption.mapData<RewardDeliveryViewModel>(data, ["id"], ["name"])
				);
			}
		});
	}

	handleDeleteReward(index: number, item: any) {
    this.healthCareWrapperService
			.deleteJoinRewardItem(item?.id)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
          this.setIndexDeleteReward.emit(index);
          this.utilityService.showSnackBarCloseLabel("Reward deleted successfully");
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
				}
			});
	}

	openSelectHealthReward(index: number = -1, row: any = {}) {
		const dialogRef = this.matDialog.open(SelectHealthRewardModalComponent, {
			width: MODAL_WIDTH,
			autoFocus: false,
			data: {
				rewardDeliveryOptions: this.rewardDeliveryOptions,
				isEditMode: index !== -1,
				rewardDetail: row
			}
		});
		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					const { data, isEditMode } = response;
					if (data) {
						if (isEditMode) {
							// if (index !== -1) this.medicalFeesDiseaseList[index] = { ...data, id: rowData?.id };
						} else {
							this.setRewardList.emit({ data: data, index });
						}
					}
				}
			});
	}

	private setTableConfig() {
		const columnTable = [
			{
				columnLabel: this.translocoService.selectTranslate("Number", {}, "healthPromotion"),
				valueFieldPath: ["index"],
				fieldId: "index"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Reward Winning Rank", {}, "healthPromotion"),
				valueFieldPath: ["reward_winning_rank"],
				fieldId: "reward_winning_rank"
				// cellTemplate: this.nameTemplate,
			},
			{
				columnLabel: this.translocoService.selectTranslate("Reward Code", {}, "healthPromotion"),
				valueFieldPath: ["running_no"],
				fieldId: "running_no"
				// cellTemplate: this.nameTemplate,
			},
			{
				columnLabel: this.translocoService.selectTranslate("Reward Name", {}, "healthPromotion"),
				valueFieldPath: ["name"],
				fieldId: "name"
				// cellTemplate: this.nameTemplate,
			},
			{
				columnLabel: this.translocoService.selectTranslate("Value", {}, "healthPromotion"),
				valueFieldPath: ["amount"],
				fieldId: "amount"
				// cellTemplate: this.nameTemplate,
			},
			{
				columnLabel: this.translocoService.selectTranslate("Remain Amount", {}, "healthPromotion"),
				valueFieldPath: ["amount_stock"],
				fieldId: "amount_stock"
				// cellTemplate: this.nameTemplate,
			},
			{
				columnLabel: of("Plus"),
				valueFieldPath: null,
				fieldId: "action",
				width: "50px",
				cellTemplate: this.action
			}
		];

		if (this.isViewMode) {
			columnTable.splice(columnTable.length - 1, 1);
		}
		this.columns = columnTable;
	}
}
