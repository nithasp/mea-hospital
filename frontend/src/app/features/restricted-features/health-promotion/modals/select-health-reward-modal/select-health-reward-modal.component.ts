import { Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { BaseComponent } from "@shared/components/base/base.component";
import { RewardConditionEnum } from "@shared/enums/reward-condition.enum";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { IRewardCondition } from "../../core/interfaces/http/IRewardCondition";
import {
	SelectHealthRewardModalForm,
	SelectHealthRewardModalFormModel
} from "../../core/models/forms/select-health-reward-modal.form";
import { HealthCareWrapperService } from "../../core/services/wrapper/health-care-wrapper.service";
import { RewardDeliveryViewModel } from "../../core/views/rewardDelivery.view";
import { TranslocoService } from "@jsverse/transloco";

@Component({
	selector: "app-select-health-reward-modal",
	templateUrl: "./select-health-reward-modal.component.html",
	styleUrls: ["./select-health-reward-modal.component.scss"]
})
export class SelectHealthRewardModalComponent extends BaseComponent implements OnInit {
	formGroupSelectReward: FormGroup<SelectHealthRewardModalForm>;
	rewardConditionOptions: AutoCompleteOption<IRewardCondition>[] = [];
	rewardDeliveryOptions: AutoCompleteOption<RewardDeliveryViewModel>[] = this.data.rewardDeliveryOptions;

	rewardConditionEnum = RewardConditionEnum;

	rewardConditionValue: number;
  startRankValue: number;
	endRankValue: number;

	pictureMission: string = "";
	rewardId: number;

	constructor(
		private fb: FormBuilder,
		private healthCareWrapperService: HealthCareWrapperService,
		private matDialogRef: MatDialogRef<SelectHealthRewardModalComponent>,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			rewardDeliveryOptions: AutoCompleteOption<RewardDeliveryViewModel>[];
			isEditMode: boolean;
			rewardDetail: any;
		}
	) {
		super();
	}

	ngOnInit() {
		this.formGroupSelectReward = this.fb.group<SelectHealthRewardModalForm>(new SelectHealthRewardModalForm());
		this.onChangeRewardCondition();
		this.getRewardConditionList();
		this.setRewardDetail();
		this.initCheckAmountStock();
	}

	initCheckAmountStock() {
    this.formGroupSelectReward.controls.start_index.valueChanges.pipe(this.pickUntil()).subscribe(value => {
			if (value) {
        this.startRankValue = value;
				this.checkAmountStock();
			}
		});
		this.formGroupSelectReward.controls.end_index.valueChanges.pipe(this.pickUntil()).subscribe(value => {
			if (value) {
				this.endRankValue = value;
				this.checkAmountStock();
			}
		});
	}

	checkAmountStock() {
		if (this.endRankValue < this.startRankValue) {
			this.formGroupSelectReward.controls.end_index.setErrors({ pattern: true });
		} else {
			this.formGroupSelectReward.controls.end_index.setErrors(null);
		}
	}

	setRewardDetail() {
		console.log("this.data.rewardDetail==>", this.data.rewardDetail);
		if (this.data.isEditMode) {
			this.rewardId = this.data.rewardDetail.id;
			this.pictureMission = this.data.rewardDetail.picture;
			this.formGroupSelectReward.patchValue(
				SelectHealthRewardModalFormModel.mapFromViewModel(this.data.rewardDetail as any)
			);
		}
	}

	getRewardConditionList() {
		this.healthCareWrapperService.getRewardConditionList().pipe(this.pickFirstOrUntil()).subscribe({
			next: response => {
				this.rewardConditionOptions = response;
			}
		});
	}

	onChangeSelectedReward(value: any) {
		if (value) {
			value = {
				...value,
				data: {
					...value.data,
					id: this.rewardId,
					reward_condition_id: this.formGroupSelectReward.controls.reward_condition_id.value,
					unique_index: this.formGroupSelectReward.controls.unique_index.value,
					start_index: this.formGroupSelectReward.controls.start_index.value,
					end_index: this.formGroupSelectReward.controls.end_index.value,
					reward_id: this.formGroupSelectReward.controls.reward_id.value,
					reward_index: this.formGroupSelectReward.controls.reward_index.value,
					healthy_score_start: this.formGroupSelectReward.controls.healthy_score_start.value,
					healthy_score_end: this.formGroupSelectReward.controls.healthy_score_end.value
				}
			};
			this.pictureMission = value.data.picture;
			this.formGroupSelectReward.patchValue(SelectHealthRewardModalFormModel.mapFromViewModel(value.data as any));
			this.formGroupSelectReward.controls.reward_id.patchValue(value.data.reward_id);
			this.formGroupSelectReward.controls.reward_status.patchValue(value.data.status);

			if (!this.data.isEditMode) {
				this.formGroupSelectReward.controls.id.patchValue(null);
			}
		} else {
			this.formGroupSelectReward.controls.running_no.reset();
			this.formGroupSelectReward.controls.name.reset();
			this.formGroupSelectReward.controls.description_th.reset();
			this.formGroupSelectReward.controls.amount.reset();
			this.formGroupSelectReward.controls.reward_type.reset();
			this.formGroupSelectReward.controls.reward_type_id.reset();
			this.formGroupSelectReward.controls.reward_type_name.reset();
			this.formGroupSelectReward.controls.amount.reset();
			this.formGroupSelectReward.controls.amount_stock.reset();
			this.formGroupSelectReward.controls.reward_status.reset();
		}
	}

	onChangeRewardCondition() {
		this.formGroupSelectReward.controls.reward_condition_id.valueChanges.subscribe(value => {
			if (value) {
				this.rewardConditionValue = value;
				this.formGroupSelectReward.controls.unique_index.clearValidators();
				this.formGroupSelectReward.controls.start_index.clearValidators();
				this.formGroupSelectReward.controls.end_index.clearValidators();
				this.formGroupSelectReward.controls.reward_index.clearValidators();
				this.formGroupSelectReward.controls.healthy_score_start.clearValidators();
				this.formGroupSelectReward.controls.healthy_score_end.clearValidators();
				if (value === RewardConditionEnum.ONLY_THIS_RANK) {
					this.formGroupSelectReward.controls.unique_index.addValidators([Validators.required]);
				}
				if (value === RewardConditionEnum.RANK_RANGE) {
					this.formGroupSelectReward.controls.start_index.addValidators([Validators.required]);
					this.formGroupSelectReward.controls.end_index.addValidators([Validators.required]);
				}
				if (value === RewardConditionEnum.THIS_RANK_AND_BELOW) {
					this.formGroupSelectReward.controls.reward_index.addValidators([Validators.required]);
				}
				if (value === RewardConditionEnum.HEALTHY_SCORE_RANGE) {
					this.formGroupSelectReward.controls.healthy_score_start.addValidators([Validators.required]);
					this.formGroupSelectReward.controls.healthy_score_end.addValidators([Validators.required]);
				}
				this.formGroupSelectReward.controls.unique_index.updateValueAndValidity();
				this.formGroupSelectReward.controls.start_index.updateValueAndValidity();
				this.formGroupSelectReward.controls.end_index.updateValueAndValidity();
				this.formGroupSelectReward.controls.reward_index.updateValueAndValidity();
				this.formGroupSelectReward.controls.healthy_score_start.updateValueAndValidity();
				this.formGroupSelectReward.controls.healthy_score_end.updateValueAndValidity();
			}
		});
	}

	handleAddHealthReward() {
		this.formGroupSelectReward.markAllAsTouched();
		if (this.formGroupSelectReward.invalid) {
			return;
		}

		let payload: any = this.formGroupSelectReward.getRawValue();
    
		payload = {
			...payload,
			reward_winning_rank: `
      ${
				payload?.reward_condition_id === 1
					? payload?.unique_index
					: payload?.reward_condition_id === 2
					? `อันดับ ${payload?.start_index} - ${payload?.end_index}`
					: payload.reward_condition_id === 3
					? `อันดับ ${payload?.reward_index} หรือต่ำกว่า`
					: payload?.reward_condition_id === 4
					? `ช่วง Healthy Score ${payload?.healthy_score_start} - ${payload?.healthy_score_end}`
					: "-"
			}
      `
		};

		if (payload?.reward_condition_id === 2) {
			const notEnoughReward = this.endRankValue - this.startRankValue + 1 > payload?.amount_stock;
			if (notEnoughReward) {
        const message = this.translocoService.translate("check_amount_stock", {}, "healthPromotion");
        this.utilityService.displayErrorSnackbarWithMessage(message);
        return
			}
		}
    this.matDialogRef.close({ data: payload });
	}
}
