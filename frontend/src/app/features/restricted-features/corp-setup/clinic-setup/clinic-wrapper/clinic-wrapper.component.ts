import { Observable, tap } from "rxjs";
import { switchMap } from "rxjs/operators";

import { Component, OnInit } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { BaseComponent } from "@shared/components/base/base.component";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { BuildingWrapperService } from "@shared/services/local-services/wrapper/building-wrapper.service";
import { ClinicWrapperService } from "@shared/services/local-services/wrapper/clinic-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { DepartmentWrapperService } from "@shared/services/local-services/wrapper/department-wrapper.service";

@Component({
	selector: "app-clinic-wrapper",
	templateUrl: "./clinic-wrapper.component.html",
	styleUrls: ["./clinic-wrapper.component.scss"]
})
export class ClinicWrapperComponent extends BaseComponent implements OnInit {
	companyDetails?: CompanyViewModel;

	clinicId: string | null = null;
	clinicName: string = "";

	hasWriteAccess = false;

	buildingCount$: Observable<number>;
	buildingCount: number;
	departmentCount$: Observable<number>;
	departmentCount: number;

	constructor(
		private route: ActivatedRoute,
		private authenticationService: AuthenticationService,
		private clinicWrapperService: ClinicWrapperService,
		private companyWrapperService: CompanyWrapperService,
		private utilityService: UtilityService,
		private departmentWrapperService: DepartmentWrapperService,
		private buildingWrapperService: BuildingWrapperService
	) {
		super();
	}

	ngOnInit() {
		this.handleParams();
		this.checkPermissions();
		this.loadClinicDetails();
		this.loadCountDetails();
		this.buildingDepartmentCountUpdate();
	}

	loadCountDetails() {
		const departmentFilterConfig: ICommonFilters = {
			q: { filters: { parentMsoIdUlid: <string>this.clinicId } }
		};
		this.departmentCount$ = this.departmentWrapperService
			.getDepartmentCount(departmentFilterConfig)
			.pipe(tap(response => (this.departmentCount = response)));
		this.buildingCount$ = this.buildingWrapperService
			.getBuildingsCount(<string>this.clinicId)
			.pipe(tap(response => (this.buildingCount = response)));
	}

	handleParams() {
		this.clinicId = this.route.snapshot.paramMap.get("clinicId") || null;
	}

	checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(
			SUB_MENU_KEYS[MAIN_MENUS_KEYS.corpSetup].CLINIC as string
		);
	}

	loadClinicDetails() {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(
				switchMap(companyDetails => {
					this.companyDetails = companyDetails;
					return this.clinicWrapperService.getClinicMinified(this.clinicId as string);
				})
			)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.clinicName = response;
				}
			});
	}

	buildingDepartmentCountUpdate() {
		this.buildingWrapperService
			.getUpdatedBuildingCount()
			.pipe(this.pickUntil())
			.subscribe(() => {
				this.buildingCount += 1;
			});

		this.departmentWrapperService
			.getUpdatedDepartmentCount()
			.pipe(this.pickUntil())
			.subscribe(() => {
				this.departmentCount += 1;
			});
	}
}
