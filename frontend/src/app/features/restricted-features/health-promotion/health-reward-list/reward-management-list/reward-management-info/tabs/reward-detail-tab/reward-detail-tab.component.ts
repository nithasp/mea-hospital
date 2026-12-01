import { IStatus } from "src/app/features/restricted-features/health-promotion/core/interfaces/http/IStatus";
import { RewardForm } from "src/app/features/restricted-features/health-promotion/core/models/forms/reward.form";

import { Component, Input } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { BaseComponent } from "@shared/components/base/base.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-reward-detail-tab",
	templateUrl: "./reward-detail-tab.component.html",
	styleUrls: ["./reward-detail-tab.component.scss"]
})
export class RewardDetailTabComponent extends BaseComponent {
	@Input() formGroup: FormGroup<RewardForm>;
	@Input() statusOptions: AutoCompleteOption<IStatus>[];
	@Input() rewardTypeOptions: AutoCompleteOption<any>[];
	@Input() rewardExchangeOptions: AutoCompleteOption<any>[];
	@Input() imageUrl: any;
	@Input() columns: any[];
	@Input() rewardStockList: any[];
	@Input() isLoading: boolean;

	renderStatusName(status: number) {
		const findData = this.statusOptions.find(e => e.id === status);
		if (findData) {
			return findData.value as string;
		}
		return "";
	}

	renderRewardTypeName(id: number) {
		const findData = this.statusOptions.find(e => e.id === id);
		if (findData) {
			return findData.value as string;
		}
		return "";
	}

	renderRewardExchangeName(id: number) {
		const findData = this.statusOptions.find(e => e.id === id);
		if (findData) {
			return findData.value as string;
		}
		return "";
	}
}
