import { finalize } from "rxjs";

import { Component, OnInit, ViewChild } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { StaffAssignBlockComponent } from "@shared/components/feature/staff-management/assign/staff-assign-block/staff-assign-block.component";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { isValidStaffPosition } from "@shared/functions/staff-management-utility-function";
import { IDeletableEntity } from "@shared/models/interfaces/base/IBase";
import { StaffAssignPayload } from "@shared/models/payload/staff.payload";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { DepartmentWrapperService } from "@shared/services/local-services/wrapper/department-wrapper.service";
import { MsoTypeEnum } from "@shared/enums/mso-type.enum";

@Component({
	selector: "app-staff-assign-info",
	templateUrl: "./staff-assign-info.component.html",
	styleUrls: ["./staff-assign-info.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class StaffAssignInfoComponent extends BaseComponent implements OnInit {
	@ViewChild(StaffAssignBlockComponent)
	staffAssignBlockComponent?: StaffAssignBlockComponent;

	staffId: string | null;
	staffType: StaffTypeEnum;
	companyDetails: CompanyViewModel;

	isSubmitting = false;
	msoTypeEnum = MsoTypeEnum;
	currentCompanyDetail: any;

	constructor(
		private route: ActivatedRoute,
		private companyWrapperService: CompanyWrapperService,
		private staffWrapperService: StaffWrapperService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private masterDataService: MasterDataService,
		private router: Router,
		private departmentWrapperService: DepartmentWrapperService,
	) {
		super();
	}

	ngOnInit() {
		this.handleRouteData();
		this.setCompanyDetails();
    this.getCompanyDetail();
	}

	handleRouteData() {
		this.staffId = this.route.snapshot.paramMap.get("staffId");
		this.staffType = this.route.snapshot.data["staffType"];
	}

	setCompanyDetails() {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: data => (this.companyDetails = data)
			});
	}

  getCompanyDetail(){

    this.departmentWrapperService
			.getCompanyDetail()
			.pipe(this.pickFirstOrUntil())
			.subscribe({ next: company => {
        if(company && company.length) this.currentCompanyDetail = company[0];
      }});
  }

	redirectToListPage(saveAndRedirect: boolean) {
		if (saveAndRedirect) {
			this.router.navigate(["../../../../../user-management/app-users/add"], {
				queryParams: { staffId: this.staffId },
				relativeTo: this.route
			});
		} else {
			this.navigateToListingWithPageState(this.router, ["../../.."], { relativeTo: this.route });
		}
	}

	saveData(saveAndRedirect: boolean) {
		const isValidStaffAssign = isValidStaffPosition(this.staffAssignBlockComponent?.staffAssignInfoFormComponent);
		if (!isValidStaffAssign) {
			this.staffAssignBlockComponent?.staffAssignInfoFormComponent.staffAssignFormGroup.markAllAsTouched();
			return;
		}
		this.isSubmitting = true;

		const payload: IDeletableEntity<StaffAssignPayload, string> = {
			items:
				this.staffAssignBlockComponent?.staffAssignInfoFormComponent?.locallyAddedStaffAssign.map(assign =>{
          if(assign.parentMsoTypeValue === this.msoTypeEnum.COMPANY && this.currentCompanyDetail) {
            assign.institution = this.currentCompanyDetail?.idUlid;
          }
					return StaffAssignPayload.mapFromFormModel(assign)
      }) || [],
			deletedItems: []
		};
		this.staffWrapperService
			.addStaffAssignDetails(this.companyDetails.idUlid, this.staffId as string, payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isSubmitting = false))
			)
			.subscribe({
				next: response => {
					const message = this.translocoService.translate("Staff position updated successfully", {}, "shared");
					this.utilityService.showSnackBarCloseLabel(message);
					this.redirectToListPage(saveAndRedirect);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
