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
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { DepartmentWrapperService } from "@shared/services/local-services/wrapper/department-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";

@Component({
	selector: "app-hospital-wrapper",
	templateUrl: "./hospital-wrapper.component.html",
	styleUrls: ["./hospital-wrapper.component.scss"]
})
export class HospitalWrapperComponent extends BaseComponent implements OnInit {
	companyDetails?: CompanyViewModel;
	hospitalId: string | null = null;
	hospitalName: string = "";
	hasWriteAccess = false;
	buildingCount$: Observable<number>;
	buildingCount: number;
	departmentCount$: Observable<number>;
	departmentCount: number;

	constructor(
		private route: ActivatedRoute,
		private authenticationService: AuthenticationService,
		private hospitalWrapperService: HospitalWrapperService,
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
		this.loadHospitalDetails();
		this.loadCountDetails();
		this.buildingDepartmentCountUpdate();
	}

	loadCountDetails() {
		const departmentFilterConfig: ICommonFilters = {
			q: { filters: { parentMsoIdUlid: <string>this.hospitalId } }
		};
		this.departmentCount$ = this.departmentWrapperService
			.getDepartmentCount(departmentFilterConfig)
			.pipe(tap(response => (this.departmentCount = response)));

		this.buildingCount$ = this.buildingWrapperService
			.getBuildingsCount(<string>this.hospitalId)
			.pipe(tap(response => (this.buildingCount = response)));
	}

	handleParams() {
		this.hospitalId = this.route.snapshot.paramMap.get("hospitalId") || null;
	}

	checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(
			SUB_MENU_KEYS[MAIN_MENUS_KEYS.corpSetup].HOSPITAL as string
		);
	}

	loadHospitalDetails() {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(
				switchMap(companyDetails => {
					this.companyDetails = companyDetails;
					return this.hospitalWrapperService.getHospitalMinified(this.hospitalId as string);
				})
			)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.hospitalName = response;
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
