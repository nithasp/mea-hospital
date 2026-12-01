import { switchMap } from "rxjs";

import { Component, OnInit } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { StaffIdentificationViewModel } from "@shared/models/view/staff.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";

@Component({
	selector: "app-identification-info-view",
	templateUrl: "./identification-info-view.component.html",
	styleUrls: ["./identification-info-view.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class IdentificationInfoViewComponent extends BaseComponent implements OnInit {
	staffId: string | null;
	staffType: StaffTypeEnum;
	companyDetails: CompanyViewModel;
	staffIdentificationData: StaffIdentificationViewModel;
	isLoading = true;

	constructor(
		private route: ActivatedRoute,
		private staffWrapperService: StaffWrapperService,
		private companyWrapperService: CompanyWrapperService,
		private utilityService: UtilityService
	) {
		super();
	}

	ngOnInit() {
		this.handleRouteData();
		this.loadData();
	}

	handleRouteData() {
		this.staffId = this.route.snapshot.paramMap.get("staffId");
		this.staffType = this.route.snapshot.data["staffType"];
	}

	loadData() {
		this.isLoading = true;
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(
				this.pickFirstOrUntil(),
				switchMap(response => {
					this.companyDetails = response;
					return this.staffWrapperService.getStaffIdentificationDetails(
						this.companyDetails.idUlid,
						this.staffId as string
					);
				})
			)
			.subscribe({
				next: data => {
					this.staffIdentificationData = data;
					this.setLatestUpdatedAtInfo();
					this.isLoading = false;
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	setUpdatedData(data: StaffIdentificationViewModel) {
		this.staffIdentificationData = data;
		this.setLatestUpdatedAtInfo();
	}

	private setLatestUpdatedAtInfo() {
		if (this.staffIdentificationData) {
			this.setUpdatedAtInfo([
				...this.staffIdentificationData.identifications,
				...this.staffIdentificationData.registrations
			]);
		}
	}
}
