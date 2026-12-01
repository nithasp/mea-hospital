import { AfterViewInit, Component } from "@angular/core";
import { Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MAIN_MENU_ROUTES } from "@shared/constants/menu-routes";

@Component({
	selector: "app-approval-committee-layout",
	templateUrl: "./approval-committee-layout.component.html",
	styleUrls: ["./approval-committee-layout.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryMasterApprovalCommittee" }]
})
export class ApprovalCommitteeLayoutComponent implements AfterViewInit {
	public listingTabList: Array<{ tabName: string; icon: string; path: string }> = [
		{
			tabName: "committee_team",
			icon: "nurse",
			path: "/inventory-master/approval-committee/committee-team"
		},
		{
			tabName: "committee_member",
			icon: "form-management",
			path: "/inventory-master/approval-committee/committee-member"
		}
	];

	public toggleListUrl = [
		"/inventory-master/approval-committee/committee-team",
		"/inventory-master/approval-committee/committee-member"
	];

	constructor(
		private translocoService: TranslocoService,
		public router: Router,
		private breadcrumbV2: BreadcrumbV2Helper
	) {}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setBreadcrumbV2();
		}, 750);
	}

	private setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("inv", {}, "inventoryMasterApprovalCommittee"),
			items: [
				{
					label: this.translocoService.selectTranslate("ac", {}, "inventoryMasterApprovalCommittee"),
					url: `/${MAIN_MENU_ROUTES.inventoryMaster}`
				}
			]
		});
	}
}
