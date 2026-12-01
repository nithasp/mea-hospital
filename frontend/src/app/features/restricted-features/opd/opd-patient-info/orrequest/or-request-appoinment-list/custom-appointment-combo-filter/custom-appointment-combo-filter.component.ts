import { Component, EventEmitter, OnInit, Output, ViewChild } from "@angular/core";
import { FormBuilder, FormControl } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { OrganizationStaffTypeEnum } from "@shared/enums/organization-staff-type.enum";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { ICommonFilters, IFilter } from "@shared/models/interfaces/base/IFilters";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { SelectComponent } from "@ui/controls/select/select.component";

@Component({
	selector: "app-custom-appointment-combo-filter",
	templateUrl: "./custom-appointment-combo-filter.component.html",
	styleUrls: ["./custom-appointment-combo-filter.component.scss"]
})
export class CustomAppointmentComboFilterComponent extends BaseComponent implements OnInit {
	@ViewChild("nurseStation") nurseStation: SelectComponent;
	@ViewChild("specialiytSelect") specialitySelect: SelectComponent;

	@Output() canceling = new EventEmitter<void>();
	public comboFilterMenu = [
		{
			id: 1,
			value: "Location Information",
			data: "location"
		},
		{
			id: 2,
			value: "Doctor Information",
			data: "doctor"
		},
		{
			id: 3,
			value: " Status",
			data: "status"
		}
	];

	statusOptions: any[] = [];

	public selectedMenu = "location";
	public departmentID: string;
	public facilityResourceType: number;
	public stationType: number;
	public organizationId: string;
	public isOrganizationLoading: boolean;
	staffType: StaffTypeEnum;
	isMedicalParty: boolean = false;
	staffTypeId: number;
	medicalPartyTypeId: number;
	selectedstatus: number[] = [];
	selectedStatusLabels: string[] = [];
	public myForm: any;

	constructor(
		private fb: FormBuilder,
		private translocoService: TranslocoService,
		private opdWrapperService: OpdWrapperService,
		private masterDataService: MasterDataService,
		private companyWrapperService: CompanyWrapperService,
		private hospitalWrapperService: HospitalWrapperService,
		private staffWrapperService: StaffWrapperService,
		private route: ActivatedRoute
	) {
		super();
	}
	ngOnInit(): void {
		this.staffType = StaffTypeEnum.DOCTOR;
		this.isMedicalParty = this.staffWrapperService.isMedicalParty(this.staffType);
		this.setOrganizationStaffType();
		this.setStaffType();
		this.comboFilterForm();
		this.statusOptions = [
			{ id: 1, label: "WAITINGLIST", controls: this.myForm.controls.status },
			{ id: 2, label: "SCHEDULED", controls: this.myForm.controls.status },
			{ id: 3, label: "VISITED", controls: this.myForm.controls.status },
			{ id: 4, label: "MISSED", controls: this.myForm.controls.status },
			{ id: 5, label: "RESCHEDULED", controls: this.myForm.controls.status },
			{ id: 6, label: "CANCELED", controls: this.myForm.controls.status }
		];
	}
	comboFilterForm() {
		this.myForm = this.fb.group({
			location: new FormControl(),
			department: new FormControl(),
			station: new FormControl(),
			doctor: new FormControl(),
			specialization: new FormControl(),
			status: new FormControl()
		});
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.getCompanyDetails();
		}, TABLE_LOAD_DELAY);
	}

	hospitalsDropdown = (pageConfig: ICommonFilters, search: string) => {
    pageConfig.q.filters = {
      status: true
    }
		return this.hospitalWrapperService.getAllHospitalsForAutoComplete(pageConfig);
	};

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
	onHospitalSelectionChanged(event: any) {}

	onSelectMenu(event: any) {
		this.selectedMenu = event;
	}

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

	public departmentSelectedChanges(data: any) {
		this.departmentID = data.id;
	}

	public nurseStationSelectedChanges(data: any) {}

	public getPrimaryDoctorDetails() {
		let check = this.opdWrapperService.getCurrentVisit();
		this.departmentSelectedChanges({ id: check.deptIdUlid, value: check.deptName });
		this.nurseStation.loadDataFromServer();
	}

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

	public specializationDropdown = (pageConfig: ICommonFilters, search: string) => {
		if (pageConfig.q.filters) {
			pageConfig.q.filters.medicalPartyType = this.medicalPartyTypeId;
			pageConfig.q.filters.orgStaffType = this.staffTypeId;
		}
		return this.staffWrapperService.getSpecialization(this.organizationId, pageConfig);
	};

	onStatusChange(status: any): void {
		const statusId = status.id;
		const index = this.selectedstatus.indexOf(statusId);
		this.myForm.controls.status.setValue(statusId);
		if (index !== -1) {
			this.selectedstatus.splice(index, 1);
		} else {
			this.selectedstatus.push(statusId);
		}

		if (this.selectedstatus.length > 0) {
			this.selectedStatusLabels = this.selectedstatus.map((statusId: any) => {
				const selectedStatus = this.statusOptions.find((status: any) => status.id === statusId);
				return selectedStatus ? selectedStatus.label : "";
			});
		} else {
			this.selectedStatusLabels = [];
		}
	}

	public cancelClicked() {
		this.canceling.emit();
	}

	applyComboFilter() {}
}
