import { Component, OnInit } from "@angular/core";
import { NavigationEnd, Router } from "@angular/router";
import { PayorBillingOpdListTypeEnum } from "@shared/enums/listing-tab-type.enum";
import { filter } from "rxjs";

@Component({
	selector: "app-opd-payor-layout",
	templateUrl: "./opd-payor-layout.component.html",
	styleUrl: "./opd-payor-layout.component.scss"
})
export class OpdPayorLayoutComponent implements OnInit {
	public toggleListUrl = [
		"/billing/payor-billing/opd-payor/ongoing",
		"/billing/payor-billing/opd-payor/ready-for-billing"
	];

	public listingTabList: Array<{ tabName: string; path: string }> = [
		{
			tabName: "on_going",
			path: "/billing/payor-billing/opd-payor/ongoing"
		},
		{
			tabName: "ready_for_billing",
			path: "/billing/payor-billing/opd-payor/ready-for-billing"
		}
	];

	public payorBillStatus: PayorBillingOpdListTypeEnum = PayorBillingOpdListTypeEnum.ONGOING;

	constructor(public router: Router) {}

	ngOnInit(): void {
		this.router.events.pipe(filter(event => event instanceof NavigationEnd)).subscribe(() => {
			this.updatePayorBillStatus(this.router.url);
		});

		this.updatePayorBillStatus(this.router.url);
	}

	private updatePayorBillStatus(url: string): void {
		this.payorBillStatus =
			url === this.toggleListUrl[0]
				? PayorBillingOpdListTypeEnum.ONGOING
				: PayorBillingOpdListTypeEnum.READY_FOR_BILLING;
	}
}
