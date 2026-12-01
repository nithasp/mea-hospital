import { finalize } from "rxjs";

import { Component, OnInit } from "@angular/core";
import { Router } from "@angular/router";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SelfPayWrapperService } from "@shared/services/local-services/wrapper/self-pay-wrapper.service";

@Component({
	selector: "app-self-pay-management",
	templateUrl: "./self-pay-management.component.html",
	styleUrls: ["./self-pay-management.component.scss"]
})
export class SelfPayManagementComponent extends BaseComponent implements OnInit {
	constructor(private router: Router, private service: SelfPayWrapperService, private utilityService: UtilityService) {
		super();
	}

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

	public goUpdate() {
		this.router.navigateByUrl(`payer-type/self-pay-management/edit`);
	}
}
