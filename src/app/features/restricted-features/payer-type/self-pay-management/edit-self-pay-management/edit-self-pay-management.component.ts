import { finalize } from "rxjs";

import { Component, OnInit } from "@angular/core";
import { Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SelfPayWrapperService } from "@shared/services/local-services/wrapper/self-pay-wrapper.service";

@Component({
	selector: "app-edit-self-pay-management",
	templateUrl: "./edit-self-pay-management.component.html",
	styleUrls: ["./edit-self-pay-management.component.scss"]
})
export class EditSelfPayManagementComponent extends BaseComponent implements OnInit {
	constructor(
		private router: Router,
		private service: SelfPayWrapperService,
		private utilityService: UtilityService,
		private translocoService: TranslocoService
	) {
		super();
	}

	selectedValue: any;
	isLoading: boolean;
	pageConfig: any = {
		page: 1,
		per_page: DEFAULT_PAGE_SIZE,
		sort_as: "asc",
		sort_on: "id"
	};
	data: any = [];

	ngOnInit(): void {
		this.loadList();
	}

	loadList() {
		this.isLoading = true;
		this.service
			.getSelfPay(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.data =
						response?.content.map(item => {
							return {
								value: item.id,
								label: item.price_parameter,
								checked: item.is_active === 1
							};
						}) ?? [];
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public goBack() {
		this.router.navigateByUrl(`payer-type/self-pay-management`);
	}

	public save() {
		if (this.selectedValue !== undefined && this.selectedValue !== null) {
			this.service
				.updateSelfPay(this.selectedValue)
				.pipe(finalize(() => {}))
				.subscribe({
					next: savedData => {
						const successMessage = this.translocoService.translate(
							"Self Payment Updated Successfully",
							{},
							"payerType"
						);
						console.log("successMessage", successMessage);
						this.utilityService.showSnackBarCloseLabel(successMessage);

						this.router.navigateByUrl(`payer-type/self-pay-management`);
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
					}
				});
		} else {
			this.utilityService.displayErrorSnackbarWithMessage("No change selected. Cannot save.");
		}
	}

	onRadioValueChanged(value: any) {
		this.selectedValue = value;
	}
}
