import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MatCalendarCellCssClasses } from "@angular/material/datepicker";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { formatDate, getCurrentDateTime, getCurrentLocalTime } from "@shared/functions/date.functions";
import { generateTimeSlots } from "@shared/functions/utility.functions";
import { ConsultSameVisitForm } from "@shared/models/forms/consult-same-visit.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { ConsultSameVisitViewModel } from "@shared/models/view/consult-same-visit.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { SelectComponent } from "@ui/controls/select/select.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-consult-same-visit-create-edit",
	templateUrl: "./consult-same-visit-create-edit.component.html",
	styleUrls: ["./consult-same-visit-create-edit.component.scss"]
})
export class ConsultSameVisitCreateEditComponent extends BaseComponent  implements OnInit, OnChanges {
	@Input() type: string = "consult";
	@Input() facilityResourceType: number;
	@Input() stationType: number;
	@Input() organizationId: string;
	@Input() consultType: string;
	@Input() priorityData: IRadio[];
	@Input() consultationTypeName: string;
	@Input() consultTypeEnum : IRadio[];

	@Input() physicalTherapistReason: Array<AutoCompleteOption<string>>;
	@Input() consultSameVisitForm: FormGroup<ConsultSameVisitForm>;
	@Output() addMoreEmitting = new EventEmitter<any>();
	@Output() updateClicking = new EventEmitter<void>();

	@ViewChild("nurseStation") nurseStation: SelectComponent;
	@ViewChild("doctorSelect") doctorSelect: SelectComponent;

	//  TODO remove this once form control is added

public slotOptions = generateTimeSlots("09:00", "22:00");
	public consultId: number | null;
	public isShowPhysicalTherapistReason: boolean;
	public primaryDoctor: string;
	public currentVisitData: VisitViewModel;
	public todayDate = getCurrentDateTime();
	public todayTime = getCurrentLocalTime();
	public doctorReset =false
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
	secondaryDoctorUuids: string[] = [];

	constructor(
		private translocoService: TranslocoService,
		private opdWrapperService: OpdWrapperService,
    private _opdRequestStateService: OPDRequestStateService
	) {
		super();
	}

	get isEdit(): boolean {
		return !!this.consultId;
	}

	ngOnInit(): void {
   this._opdRequestStateService.secondaryDoctorUuids$
        .pipe(this.pickUntil()) 
        .subscribe(uuids => {
            this.secondaryDoctorUuids = uuids;
        });

		this.currentVisitData = this._opdRequestStateService.currentOPDVisit as VisitViewModel;
		this.consultSameVisitForm.controls.doctor_organization_id.setValue(this.organizationId);
		this.consultSameVisitForm.controls.primary_doctor_uuid.setValue(this.currentVisitData?.doctor?.idUlid);
    this.consultSameVisitForm.controls.institution_name.setValue(this.currentVisitData?.institutionName);
    this.consultSameVisitForm.controls.institution_uuid.setValue(this.currentVisitData?.institutionId)
		this.primaryDoctor = this.currentVisitData.doctor?.idUlid;
		this.consultSameVisitForm.controls.consultation_type.setValue(this.consultTypeEnum[0].value);
		this.pushUniqueDoctorUuid(this.primaryDoctor);
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["consultSameVisitForm"] && !changes["consultSameVisitForm"].firstChange) {
			this.consultSameVisitForm.controls.doctor_organization_id.setValue(this.organizationId);
			this.consultId = this.consultSameVisitForm.controls.id.value;
			const currentEditDoctor= this.consultSameVisitForm.controls.secondary_doctor_uuid.value
			if(currentEditDoctor){
			this.includeDoctor(currentEditDoctor!)
			}
			this.setShowPhysicalTherapistReason();
			this.nurseStation.loadDataFromServer();
			this.doctorSelect.loadDataFromServer();
		} else if (this.consultSameVisitForm.controls.id.value && changes["consultSameVisitForm"].firstChange) {
			this.consultSameVisitForm.controls.doctor_organization_id.setValue(this.organizationId);
			this.consultId = this.consultSameVisitForm.controls.id.value;
		}
	}

	useDepartmentApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = [];
		if (Array.isArray(pageConfig.q.selectedIdOnTop) && pageConfig.q.selectedIdOnTop.length > 0) {
			pageConfig.q.selectedIdOnTop = pageConfig.q.selectedIdOnTop;
		}
		return this.opdWrapperService.getDepartmentForAutoComplete(pageConfig);
	};

	nurseStationApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = [];
		if (Array.isArray(pageConfig.q.selectedIdOnTop) && pageConfig.q.selectedIdOnTop.length > 0) {
			pageConfig.q.selectedIdOnTop = pageConfig.q.selectedIdOnTop;
		}
		pageConfig.q.filters = {
			departmentIdUlids: [this.consultSameVisitForm.controls.department_uuid.value ?? ""],
			facilityResourceType: this.facilityResourceType,
			stationType: this.stationType,
			status: true
		};
		return this.opdWrapperService.getAllNurseStationsForAutoComplete(pageConfig);
	};

	doctorList = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = [];
		if (Array.isArray(pageConfig.q.selectedIdOnTop) && pageConfig.q.selectedIdOnTop.length > 0) {
			pageConfig.q.selectedIdOnTop = pageConfig.q.selectedIdOnTop;
		}
		pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };
		pageConfig.q.filters = { department: this.consultSameVisitForm.controls.department_uuid.value ?? "" };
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
	public nurseStationSelectedChanges(data: any) {
		this.consultSameVisitForm.controls.nurse_station_name.setValue(data.value);
	}

	public appointmentSourceSelectedChanges(data: any) {
		this.consultSameVisitForm.controls.appointment_source_name.setValue(data.value);
	}

	public doctorSelectedChanges(data: any) {
		this.consultSameVisitForm.controls.doctor_name.setValue(data.value);
    this.consultSameVisitForm.controls.secondary_doctor_uuid.setValue(data.id);
	}

	public leadSourceSelectedChanges(data: any) {
		this.consultSameVisitForm.controls.lead_source_name.setValue(data.value);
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

	dateClass = (date: Date): MatCalendarCellCssClasses => {
		const curDate = Number(formatDate(date, "DD"));

		if (curDate % 5 == 0) {
			return "status-primary";
		} else if (curDate % 4 === 0) {
			return "status-error";
		} else if (curDate % 2 === 0) {
			return ["status-bg-danger", "status-indicator-danger"];
		} else if (curDate % 3 === 0) {
			return "status-text-success";
		} else if (curDate === 1) {
			return "status-info";
		}

		return "status-indicator-success";
	};

	addMoreConsult() {
		this.pushUniqueDoctorUuid(this.consultSameVisitForm.controls.secondary_doctor_uuid.value!)
		this.consultSameVisitForm.controls.consultation_type.setValue(this.consultTypeEnum[0].value);
		this.addMoreEmitting.emit(this.consultSameVisitForm);
	}

   pushUniqueDoctorUuid(uuid: string) {
    if (uuid && !this.secondaryDoctorUuids.includes(uuid)) {
        this.secondaryDoctorUuids.push(uuid);
    } 
   }
   includeDoctor(doctorUuid: string) {
    const index = this.secondaryDoctorUuids.indexOf(doctorUuid);
    if (index !== -1) {
        this.secondaryDoctorUuids.splice(index, 1);
    }
} 
}