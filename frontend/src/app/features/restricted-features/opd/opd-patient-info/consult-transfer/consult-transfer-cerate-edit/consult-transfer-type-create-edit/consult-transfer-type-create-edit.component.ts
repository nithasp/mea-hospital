import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { getCurrentDateTime, getCurrentLocalTime } from "@shared/functions/date.functions";
import { ConsultTransferTypeForm } from "@shared/models/forms/consult-transfer-type.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { SelectComponent } from "@ui/controls/select/select.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-consult-transfer-type-create-edit",
	templateUrl: "./consult-transfer-type-create-edit.component.html",
	styleUrls: ["./consult-transfer-type-create-edit.component.scss"]
})
export class ConsultTransferTypeCreateEditComponent extends BaseComponent implements OnInit, OnChanges {
	@Input() type: string = "consult";
	@Input() facilityResourceType: number;
	@Input() stationType: number;
	@Input() organizationId: string;
	@Input() consultType: string;
	@Input() priorityData: IRadio[];
	@Input() physicalTherapistReason: Array<AutoCompleteOption<string>>;
	@Input() consultSameVisitForm: FormGroup<ConsultTransferTypeForm>;
	@Input() consultationTypeName: string;
	@Output() addMoreEmitting = new EventEmitter<void>();
	@Output() updateClicking = new EventEmitter<void>();

	@ViewChild("nurseStation") nurseStation: SelectComponent;
	@ViewChild("doctorSelect") doctorSelect: SelectComponent;
	@ViewChild("departmentSelect") departmentSelect: SelectComponent;

	//  TODO remove this once form control is added

	public consultId: number | null;
	public isShowPhysicalTherapistReason: boolean;
	public primaryDoctor: string;
	public currentVisitData: VisitViewModel;
	public todayDate = getCurrentDateTime();
	public todayTime = getCurrentLocalTime();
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
	DoctorUuids: string[] = [];

	constructor(
		private translocoService: TranslocoService,
		private opdWrapperService: OpdWrapperService,
		private masterDataService: MasterDataService,
		private companyWrapperService: CompanyWrapperService,
		private _opdRequestStateService: OPDRequestStateService,
		private fb: FormBuilder
	) {
		super()
	}

	get isEdit(): boolean {
		return !!this.consultId;
	}

	ngOnInit(): void {
		this._opdRequestStateService.DoctorUuids$
        .pipe(this.pickUntil()) 
        .subscribe(uuids => {
            this.DoctorUuids = uuids;
        });
		this.currentVisitData = this.opdWrapperService.getCurrentVisit();
		this.consultSameVisitForm.controls.doctor_organization_id.setValue(this.organizationId);
		this.primaryDoctor = this.currentVisitData?.doctor?.idUlid;
		this.pushUniqueDoctorUuid(this.primaryDoctor);
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["consultSameVisitForm"] && !changes["consultSameVisitForm"].firstChange) {
			this.consultSameVisitForm.controls.doctor_organization_id.setValue(this.organizationId);
			this.consultId = this.consultSameVisitForm.controls.id.value;
			const currentEditDoctor= this.consultSameVisitForm.controls.doctor_uuid.value
			if(currentEditDoctor){
			this.includeDoctor(currentEditDoctor!)
			}
			this.nurseStation.loadDataFromServer();
			this.doctorSelect.loadDataFromServer();
			this.departmentSelect.loadDataFromServer();
		} else if (this.consultSameVisitForm.controls.id.value && changes["consultSameVisitForm"].firstChange) {
			this.consultSameVisitForm.controls.doctor_organization_id.setValue(this.organizationId);
			this.consultId = this.consultSameVisitForm.controls.id.value;
		}
	}

	useInstitutionApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = [];
		if (Array.isArray(pageConfig.q.selectedIdOnTop) && pageConfig.q.selectedIdOnTop.length > 0) {
			pageConfig.q.selectedIdOnTop = pageConfig.q.selectedIdOnTop;
		}
    pageConfig.q.filters = {
      status: true
    }
		return this.opdWrapperService.getAllHospitalsForAutoComplete(pageConfig);
	};

	useDepartmentApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.filters = {
			parentMsoIdUlids: [this.consultSameVisitForm.controls.institution_uuid.value ?? ""]
		};

		pageConfig.q.selectedIdOnTop = [];
		if (Array.isArray(pageConfig.q.selectedIdOnTop) && pageConfig.q.selectedIdOnTop.length > 0) {
			pageConfig.q.selectedIdOnTop = pageConfig.q.selectedIdOnTop;
		}
		return this.opdWrapperService.getDepartmentForAutoComplete(pageConfig);
	};

	nurseStationApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.filters = {
			departmentIdUlids: [this.consultSameVisitForm.controls.department_uuid.value ?? ""],
			facilityResourceType: this.facilityResourceType,
			stationType: this.stationType,
			status: true
		};
		pageConfig.q.selectedIdOnTop = [];
		if (Array.isArray(pageConfig.q.selectedIdOnTop) && pageConfig.q.selectedIdOnTop.length > 0) {
			pageConfig.q.selectedIdOnTop = pageConfig.q.selectedIdOnTop;
		}
		return this.opdWrapperService.getAllNurseStationsForAutoComplete(pageConfig);
	};

	doctorList = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };
		pageConfig.q.filters = { department: this.consultSameVisitForm.controls.department_uuid.value ?? "" };
		pageConfig.q.selectedIdOnTop = [];
		if (Array.isArray(pageConfig.q.selectedIdOnTop) && pageConfig.q.selectedIdOnTop.length > 0) {
			pageConfig.q.selectedIdOnTop = pageConfig.q.selectedIdOnTop;
		}
		return this.opdWrapperService.getAllDoctorListForAutocomplete(this.organizationId, pageConfig).pipe();
	};

	public departmentSelectedChanges(data: any) {
		this.consultSameVisitForm.controls.department_name.setValue(data.value);
		this.consultSameVisitForm.controls.doctor_name.reset();
		this.consultSameVisitForm.controls.doctor_uuid.reset();
		this.consultSameVisitForm.controls.nurse_station_name.reset();
		this.consultSameVisitForm.controls.nurse_station_uuid.reset();
		this.nurseStation.loadDataFromServer();
		this.doctorSelect.loadDataFromServer();
	}

	public institutionSelectedChanges(data: any) {
		this.consultSameVisitForm.controls.institution_name.setValue(data.value);
		this.departmentSelect.loadDataFromServer();
	}

	public nurseStationSelectedChanges(data: any) {
		this.consultSameVisitForm.controls.nurse_station_name.setValue(data.value);
	}

	public doctorSelectedChanges(data: any) {
		this.consultSameVisitForm.controls.doctor_name.setValue(data.value);
	}

	public priorityTypeChanges(typeId: number) {
		this.consultSameVisitForm.controls.priority_type_name.setValue(
			this.priorityData.find(item => item.value === typeId)?.label ?? ""
		);
	}

	public physicalTherapistReasonChanges(data: Array<AutoCompleteOption<string>> | AutoCompleteOption<string>) {
		if (!Array.isArray(data)) {
			this.consultSameVisitForm.controls.physical_therapist_reason_name.setValue(data.value.toString() ?? "");
		}
	}

	setShowPhysicalTherapistReason() {
		this.isShowPhysicalTherapistReason =
			this.consultSameVisitForm.controls.consult_physical_therapist.value === true ||
			this.consultSameVisitForm.controls.consult_physical_therapist.value === "Y";
	}
	public pushUniqueDoctorUuid(uuid: string) {
		if (uuid && !this.DoctorUuids.includes(uuid)) {
			this.DoctorUuids.push(uuid);
		} 
	   }

	  public  includeDoctor(doctorUuid: string) {
		const index = this.DoctorUuids.indexOf(doctorUuid);
		if (index !== -1) {
			this.DoctorUuids.splice(index, 1);
		}
	} 
}
