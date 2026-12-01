import { switchMap } from "rxjs";

import { Component, OnInit } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { StaffQualificationViewModel } from "@shared/models/view/staff.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";

@Component({
	selector: "app-qualification-info-view",
	templateUrl: "./qualification-info-view.component.html",
	styleUrls: ["./qualification-info-view.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class QualificationInfoViewComponent extends BaseComponent implements OnInit {
	staffId: string | null;
	staffType: StaffTypeEnum;
	companyDetails: CompanyViewModel;
	staffQualificationData?: StaffQualificationViewModel;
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
					return this.staffWrapperService.getStaffQualificationDetails(
						this.companyDetails.idUlid,
						this.staffId as string
					);
				})
			)
			.subscribe({
				next: data => {
					this.staffQualificationData = data;
					this.setLatestUpdatedAtInfo();
					this.isLoading = false;
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	setUpdatedData(data: StaffQualificationViewModel) {
		this.staffQualificationData = data;
		this.setLatestUpdatedAtInfo();
	}

	private setLatestUpdatedAtInfo() {
		if (this.staffQualificationData) {
			this.setUpdatedAtInfo([
				...this.staffQualificationData.qualifications,
				...this.staffQualificationData.certificates
			]);
		}
	}
}
