import { forkJoin } from "rxjs";

import { Component, OnInit, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { NurseStationTypeEnum } from "@shared/enums/nurse-station-type.enum";
import { generateTimeSlots } from "@shared/functions/utility.functions";
import { ORPatientAppointmentForm } from "@shared/models/forms/o-rpatient-appointment.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { SelectComponent } from "@ui/controls/select/select.component";

@Component({
	selector: "app-or-appointment-edit",
	templateUrl: "./or-appointment-edit.component.html",
	styleUrls: ["./or-appointment-edit.component.scss"]
})
export class OrAppointmentEditComponent implements OnInit {
	@ViewChild("nurseStation") nurseStation: SelectComponent;
	@ViewChild("doctorSelect") doctorSelect: SelectComponent;

	public appointmentFrom: FormGroup<ORPatientAppointmentForm>;
	public isEnumDataLoading: boolean;
	public isOrganizationLoading: boolean;
	public facilityResourceType: number;
	public stationType: number;
	public organizationId: string;

	slotOptions = generateTimeSlots("09:00", "22:00");
	public itemSource: IRadio[] = [
		{
			value: "New Visit (OPD)",
			label: "New Visit (OPD)",
			thaiLabel: "ท้องถิ่น"
		},
		{
			value: "New Admission (IPD)",
			label: "New Admission (IPD)",
			thaiLabel: "ต้นฉบับ"
		}
	];

	public leadSourceList: Array<any> = [
		{
			id: 1,
			value: "Catalog Price",
			data: null
		},
		{
			id: 2,
			value: "Mark up/ Mark down",
			data: null
		},
		{
			id: 3,
			value: "Custom Price",
			data: null
		}
	];

	public appointmentSourceList: Array<any> = [
		{
			id: 1,
			value: "Catalog Price",
			data: null
		},
		{
			id: 2,
			value: "Mark up/ Mark down",
			data: null
		},
		{
			id: 3,
			value: "Custom Price",
			data: null
		}
	];

	constructor(
		private fb: FormBuilder,
		private opdWrapperService: OpdWrapperService,
		private masterDataService: MasterDataService,
		private companyWrapperService: CompanyWrapperService
	) {}

	ngOnInit(): void {
		this.appointmentFrom = this.fb.group(new ORPatientAppointmentForm());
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

	nurseStationApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.filters = {
			departmentIdUlids: [this.appointmentFrom.controls.department_uuid.value ?? ""],
			facilityResourceType: this.facilityResourceType,
			stationType: this.stationType,
			status: true
		};
		return this.opdWrapperService.getAllNurseStationsForAutoComplete(pageConfig);
	};

	doctorList = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };
		pageConfig.q.filters = { department: this.appointmentFrom.controls.department_uuid.value ?? "" };
		return this.opdWrapperService.getAllDoctorListForAutocomplete(this.organizationId, pageConfig).pipe();
	};

	useDepartmentApi = (pageConfig: ICommonFilters, search: string) => {
		return this.opdWrapperService.getDepartmentForAutoComplete(pageConfig);
	};
	public departmentSelectedChanges(data: any) {
		this.appointmentFrom.controls.department_name.setValue(data.value);
		this.appointmentFrom.controls.doctor_name.reset();
		this.appointmentFrom.controls.doctor_uuid.reset();
		this.appointmentFrom.controls.nurse_station_name.reset();
		this.appointmentFrom.controls.nurse_station_uuid.reset();
		this.nurseStation.loadDataFromServer();
		this.doctorSelect.loadDataFromServer();
	}
	public nurseStationSelectedChanges(data: any) {
		this.appointmentFrom.controls.nurse_station_name.setValue(data.value);
	}

	public doctorSelectedChanges(data: any) {
		this.appointmentFrom.controls.doctor_name.setValue(data.value);
	}
}
