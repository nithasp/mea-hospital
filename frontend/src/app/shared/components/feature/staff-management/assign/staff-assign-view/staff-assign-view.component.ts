import { switchMap } from "rxjs";
import { finalize } from "rxjs/operators";

import { Component, OnInit } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { StaffAssignViewModel } from "@shared/models/view/staff.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";

@Component({
	selector: "app-staff-assign-view",
	templateUrl: "./staff-assign-view.component.html",
	styleUrls: ["./staff-assign-view.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class StaffAssignViewComponent extends BaseComponent implements OnInit {
	staffId: string | null;
	staffType: StaffTypeEnum;
	companyDetails: CompanyViewModel;
	staffAssignInfo: StaffAssignViewModel[] = [];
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
					return this.staffWrapperService.getStaffAssignDetails(this.companyDetails?.idUlid, this.staffId as string);
				}),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: data => {
					this.staffAssignInfo = data;
					this.setLatestUpdatedAtInfo();
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	setUpdatedData(data: StaffAssignViewModel[]) {
		this.staffAssignInfo = data;
		this.setLatestUpdatedAtInfo();
	}

	private setLatestUpdatedAtInfo() {
		this.setUpdatedAtInfo([...this.staffAssignInfo]);
	}
}
