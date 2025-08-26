import { forkJoin } from "rxjs";

import { AfterViewInit, Component, OnInit, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { NurseStationTypeEnum } from "@shared/enums/nurse-station-type.enum";
import { OrganizationStaffTypeEnum } from "@shared/enums/organization-staff-type.enum";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { ORRequestForm } from "@shared/models/forms/or-request.form";
import { ICommonFilters, IFilter } from "@shared/models/interfaces/base/IFilters";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { SelectComponent } from "@ui/controls/select/select.component";

@Component({
	selector: "app-or-request-appointment-form",
	templateUrl: "./or-request-appointment-form.component.html",
	styleUrls: ["./or-request-appointment-form.component.scss"]
})
export class OrRequestAppointmentFormComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("nurseStation") nurseStation: SelectComponent;
	@ViewChild("surgeonSelect") surgeonSelect: SelectComponent;
	@ViewChild("specialitySelect") specialitySelect: SelectComponent;

	public orAppiontmentForm: FormGroup<ORRequestForm>;
	public departmentID: string;
	public facilityResourceType: number;
	public stationType: number;
	public organizationId: string;
	public isOrganizationLoading: boolean;
	public isEnumDataLoading: boolean;
	staffType: StaffTypeEnum;
	isMedicalParty: boolean = false;
	staffTypeId: number;
	medicalPartyTypeId: number;

	public appointmentTypeData = [
		{
			value: 0,
			label$: this.translocoService.selectTranslate("new_visit", {}, "opd"),
			checked: true
		},
		{
			value: 1,
			label$: this.translocoService.selectTranslate("new_admission", {}, "opd"),
			checked: false
		}
	];
	constructor(
		private fb: FormBuilder,
		private translocoService: TranslocoService,
		private opdWrapperService: OpdWrapperService,
		private masterDataService: MasterDataService,
		private companyWrapperService: CompanyWrapperService,
		private hospitalWrapperService: HospitalWrapperService,
		private staffWrapperService: StaffWrapperService
	) {
		super();
	}

	ngOnInit(): void {
		this.orAppiontmentForm = this.fb.group(new ORRequestForm());
		this.staffType = StaffTypeEnum.DOCTOR;
		this.isMedicalParty = this.staffWrapperService.isMedicalParty(this.staffType);
		this.setOrganizationStaffType();
		this.setStaffType();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.getCompanyDetails();
			this.getFacilityStationTypeEnum();
			this.getPrimaryDoctorDetails();
			this.surgeonSelect.loadDataFromServer();
			this.specialitySelect.loadDataFromServer();
		}, TABLE_LOAD_DELAY);
	}

	public specializationDropdown = (pageConfig: ICommonFilters, search: string) => {
		if (pageConfig.q.filters) {
			pageConfig.q.filters.medicalPartyType = this.medicalPartyTypeId;
			pageConfig.q.filters.orgStaffType = this.staffTypeId;
		}
		return this.staffWrapperService.getSpecialization(this.organizationId, pageConfig);
	};
	onRadioValueChanged(value: any) {}

	public nurseStationApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.filters = {
			departmentIdUlids: [this.departmentID],
			facilityResourceType: this.facilityResourceType,
			stationType: this.stationType,
			status: true
		};
		return this.opdWrapperService.getAllNurseStationsForAutoComplete(pageConfig);
	};

	public surgeonListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };
		pageConfig.q.filters = { department: this.departmentID };
		pageConfig.q.selectedIdOnTop = [];
		if (Array.isArray(pageConfig.q.selectedIdOnTop) && pageConfig.q.selectedIdOnTop.length > 0) {
			pageConfig.q.selectedIdOnTop = pageConfig.q.selectedIdOnTop;
		}
		return this.opdWrapperService.getAllDoctorListForAutocomplete(this.organizationId, pageConfig);
	};

	public useDepartmentApi = (pageConfig: ICommonFilters, search: string) => {
		return this.opdWrapperService.getDepartmentForAutoComplete(pageConfig);
	};

	private getCompanyDetails() {
		this.isOrganizationLoading = true;
		this.companyWrapperService.getFirstCompanyDetails().subscribe({
			next: data => {
				if (!data?.idUlid) {
					return;
				}
				this.organizationId = data?.idUlid;
			},
			complete: () => (this.isOrganizationLoading = false)
		});
	}

	private getFacilityStationTypeEnum() {
		this.isEnumDataLoading = true;
		forkJoin([
			this.masterDataService.getMasterTypes(MasterDataEnum.FACILITY_RESOURCE_TYPES),
			this.masterDataService.getMasterTypes(MasterDataEnum.NURSE_STATION_TYPES)
		])
			.pipe()
			.subscribe({
				next: response => {
					this.facilityResourceType = response[0].items.find(
						value => value.label === FacilityResourceTypesEnum.NURSE_STATION
					)?.idInt as number;
					this.stationType = response[1].items.find(value => value.label === NurseStationTypeEnum.OPD)?.idInt as number;
				},
				complete: () => (this.isEnumDataLoading = false)
			});
	}

	public getPrimaryDoctorDetails() {
		let check = this.opdWrapperService.getCurrentVisit();
		this.departmentSelectedChanges({ id: check.deptIdUlid, value: check.deptName });
		this.nurseStation.loadDataFromServer();
	}

	hospitalsDropdown = (pageConfig: ICommonFilters, search: string) => {
    pageConfig.q.filters = {
      status: true
    }
		return this.hospitalWrapperService.getAllHospitalsForAutoComplete(pageConfig);
	};

	public departmentSelectedChanges(data: any) {
		this.departmentID = data.id;
	}

	public nurseStationSelectedChanges(data: any) {}

	public surgeonSelectedChanges(data: any) {}

	public onHospitalSelectionChanged(event: any) {}

	private setStaffType() {
		this.staffWrapperService
			.getStaffType(this.isMedicalParty, this.staffType)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.staffTypeId = response?.idInt as number;
					this.getCompanyDetails();
					this.specialitySelect.loadDataFromServer();
				}
			});
	}

	private setOrganizationStaffType() {
		this.masterDataService
			.getMasterTypes(MasterDataEnum.ORGANIZATION_STAFF_TYPE)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					const type = this.isMedicalParty ? OrganizationStaffTypeEnum.MEDICAL : OrganizationStaffTypeEnum.NON_MEDICAL;
					this.medicalPartyTypeId = response.items?.find(item => item.label === type)?.idInt as number;

					this.getCompanyDetails();
					this.specialitySelect.loadDataFromServer();
				}
			});
	}

	setDefaultFilter(): Partial<IFilter> {
		if (this.isMedicalParty) {
			return {
				medicalPartyType: this.staffTypeId,
				orgStaffType: this.medicalPartyTypeId
			};
		} else {
			return {
				nonMedicalPartyType: this.staffTypeId,
				orgStaffType: this.medicalPartyTypeId
			};
		}
	}
}
