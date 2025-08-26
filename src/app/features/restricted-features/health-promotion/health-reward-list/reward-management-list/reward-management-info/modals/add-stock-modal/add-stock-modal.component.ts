import { StocksType } from "src/app/features/restricted-features/health-promotion/core/interfaces/http/IHealthReward";
import {
	RewardStockForm,
	RewardStockFormModel
} from "src/app/features/restricted-features/health-promotion/core/models/forms/reward.form";
import { SelectHealthRewardModalComponent } from "src/app/features/restricted-features/health-promotion/modals/select-health-reward-modal/select-health-reward-modal.component";

import { Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { BaseComponent } from "@shared/components/base/base.component";
import { formatDate } from "@shared/functions/date.functions";
import { UtilityService } from "@shared/services/global-services/base/utility.service";

@Component({
	selector: "app-add-stock-modal",
	templateUrl: "./add-stock-modal.component.html",
	styleUrls: ["./add-stock-modal.component.scss"]
})
export class AddStockModalComponent extends BaseComponent implements OnInit {
	formGroup: FormGroup<RewardStockForm>;
	rewardId: number;

	constructor(
		private fb: FormBuilder,
		private matDialogRef: MatDialogRef<SelectHealthRewardModalComponent>,
		private utilityService: UtilityService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			isEditMode: boolean;
			rewardDetail: any;
		}
	) {
		super();
	}

	ngOnInit() {
		this.formGroup = this.fb.group<RewardStockForm>(new RewardStockForm());
		this.setRewardDetail();
	}

	setRewardDetail() {
		console.log("this.data.isEditMode >>>", this.data.isEditMode);
		console.log("this.data.rewardDetail >>>", this.data.rewardDetail);
		if (this.data.isEditMode) {
			this.rewardId = this.data.rewardDetail.id;
			this.formGroup.patchValue(RewardStockFormModel.mapFromViewModel(this.data.rewardDetail as StocksType));
		}
	}

	handleAddStockReward() {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.invalid) {
			this.utilityService.displayErrorSnackbarWithMessage("กรุณากรอกข้อมูลให้ครบถ้วน");
			return;
		}

		let payload = this.formGroup.getRawValue();
		if (!this.data.isEditMode) {
			// NOTE: if new stock add, default create_at as today and no create_by
			payload = {
				...payload,
				create_at: formatDate(new Date(), "DD/MM/YYYY"),
				create_by: "-" // TODO: ask if create_by will update after save?
			};
		}
		this.matDialogRef.close({ data: payload });
	}
}
