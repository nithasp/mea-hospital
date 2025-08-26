import { Component, OnInit } from "@angular/core";
import { NavigationEnd, Router } from "@angular/router";
import { PayorBillingIpdListTypeEnum } from "@shared/enums/listing-tab-type.enum";
import { filter } from "rxjs";

@Component({
	selector: "app-ipd-payor-layout",
	templateUrl: "./ipd-payor-layout.component.html",
	styleUrl: "./ipd-payor-layout.component.scss"
})
export class IpdPayorLayoutComponent implements OnInit {
	public toggleListUrl = ["/billing/payor-billing/ipd-payor/admit", "/billing/payor-billing/ipd-payor/discharge"];

	public listingTabList: Array<{ tabName: string; path: string }> = [
		{
			tabName: "admit",
			path: "/billing/payor-billing/ipd-payor/admit"
		},
		{
			tabName: "discharge",
			path: "/billing/payor-billing/ipd-payor/discharge"
		}
	];
	public payorBillStatus: PayorBillingIpdListTypeEnum = PayorBillingIpdListTypeEnum.ADMISSION;

	constructor(public router: Router) {}

	ngOnInit(): void {
		this.router.events.pipe(filter(event => event instanceof NavigationEnd)).subscribe(() => {
			this.updatePayorBillStatus(this.router.url);
		});

		this.updatePayorBillStatus(this.router.url);
	}

	private updatePayorBillStatus(url: string): void {
		this.payorBillStatus =
			url === this.toggleListUrl[0] ? PayorBillingIpdListTypeEnum.ADMISSION : PayorBillingIpdListTypeEnum.DISCHARGE;
	}
}
