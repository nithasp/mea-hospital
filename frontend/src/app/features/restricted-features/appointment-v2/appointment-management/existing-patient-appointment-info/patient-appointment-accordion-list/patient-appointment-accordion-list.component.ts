import { forkJoin } from "rxjs";

import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from "@angular/core";
import { BaseComponent } from "@shared/components/base/base.component";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { PatientAppointmentViewModel } from "@shared/models/view/patient-appointment.view";
import { PatientAppointmentStatusEnum } from "@shared/enums/patient-appointment.enum";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { PatientOrderForm, PatientOrderFormModel } from "@shared/models/forms/patient-order.form";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IPatientOrderOutlet } from "@shared/models/interfaces/http/IPatientOrderOutlet";
import { PatientOrderViewModel } from "@shared/models/view/patient-order.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { compact, flatten } from "lodash";
import { PreOrderFormModel } from "@shared/models/forms/appointment-pre-order.form";

@Component({
	selector: "app-patient-appointment-accordion-list",
	templateUrl: "./patient-appointment-accordion-list.component.html",
	styleUrls: ["./patient-appointment-accordion-list.component.scss"]
})
export class PatientAppointmentAccordionListComponent extends BaseComponent implements OnInit {
	@Output() editEventEmit: EventEmitter<any> = new EventEmitter<any>();
	@Output() deleteEventEmit: EventEmitter<any> = new EventEmitter<any>();
	@Output() printEventEmit: EventEmitter<any> = new EventEmitter<any>();
  @Output() onConfirmAppointment: EventEmitter<void> = new EventEmitter();

	@Input() patientAppointmentView: PatientAppointmentViewModel | any = {} as any;
	@Input() appointmentTypeEnumOptions: Array<AutoCompleteOption<any>>;
	@Input() leadSourceEnumOptions: Array<AutoCompleteOption<any>>;
	@Input({ required: true }) appointmentSource: string;

	public statusColor: Map<string, StatusEnum> = new Map(
		Object.entries({
			[PatientAppointmentStatusEnum.SCHEDULED]: StatusEnum.primary,
			[PatientAppointmentStatusEnum.RESCHEDULED]: StatusEnum.danger,
			[PatientAppointmentStatusEnum.VISITED]: StatusEnum.success,
			[PatientAppointmentStatusEnum.MISSED]: StatusEnum.missed,
			[PatientAppointmentStatusEnum.CANCELLED]: StatusEnum.error
		})
	);
	public PatientAppointmentStatusEnum = PatientAppointmentStatusEnum;
	public StatusEnum = StatusEnum;
	public placedPatientOrderForm: FormGroup<PatientOrderForm>;
	public orderData: PatientOrderViewModel[];
	public severityList: IChipSet[];
	public outletsList: Array<AutoCompleteOption<IPatientOrderOutlet>>;
	public masterTypes: IPageableData<IMasterData>;
	public staffTypes: IMasterData | undefined;
	public placedOrdersList: PatientOrderViewModel;
	public currentPatientVisit: VisitViewModel;
	public isPatientOrderLoading: boolean = false;

	constructor(
		private opdWrapperService: OpdWrapperService,
		private sharedWrapperService: SharedWrapperService,
		private utilityService: UtilityService,
		private masterDataService: MasterDataService,
		private staffWrapperService: StaffWrapperService,
		private fb: FormBuilder
	) {
		super();
	}

	ngOnInit(): void {
		this.placedPatientOrderForm = this.fb.group(new PatientOrderForm());
		this.currentPatientVisit = this.opdWrapperService.getCurrentVisit();
		this.loadData();
	}

	public get appointmentTypeEnumName() {
		return this.appointmentTypeEnumOptions.find(_x => _x.id === this.patientAppointmentView.appointment_type.id)?.value;
	}

	public get leadSourceEnumName() {
		return this.leadSourceEnumOptions.find(_x => _x.id === this.patientAppointmentView.lead_source.id)?.value;
	}

	private loadData() {
		this.isPatientOrderLoading = true;
		forkJoin({
			severityList: this.getSeverityList(),
			masterTypes: this.getMasterTypes(),
			staffTypes: this.getStaffTypes()
		}).pipe(this.pickFirstOrUntil()).subscribe({
			next: (result: any) => {
				this.severityList = result.severityList ?? [];
				this.masterTypes = result.masterTypes;
				this.staffTypes = result.staffTypes;
				this.initForm();
				this.isPatientOrderLoading = false;
			},
			error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
		});
	}

	private getMasterTypes() {
		return this.masterDataService.getMasterTypes(MasterDataEnum.ORGANIZATION_STAFF_TYPE).pipe(this.pickFirstOrUntil());
	}

	private getStaffTypes() {
		return this.staffWrapperService.getStaffType(true, StaffTypeEnum.NURSE).pipe(this.pickFirstOrUntil());
	}

	private getSeverityList() {
		return this.sharedWrapperService
			.getSeverityChipSet({
				severity_module: "Radiology"
			})
			.pipe(this.pickFirstOrUntil());
	}

	initForm() {
		this.placedOrdersList = this.patientAppointmentView?.pre_order_request;
		const result = {
			...this.placedOrdersList,
			organization_uuid: this.patientAppointmentView.organization_uuid,
			radiology: this.flattenArray(this.placedOrdersList?.radiology),
			lab: this.flattenArray(this.placedOrdersList?.lab),
			procedure: this.flattenArray(this.placedOrdersList?.procedure),
			supply: this.flattenArray(this.placedOrdersList?.supply),
			medication: this.flattenArray(this.placedOrdersList?.medication),
			nutrition: this.flattenArray(this.placedOrdersList?.nutrition)
		};

		const mappedData = PatientOrderFormModel.mapFromViewModel(result);
		this.placedPatientOrderForm.patchValue(mappedData);

		try {
			if (!this.patientAppointmentView.id)
				this.placedPatientOrderForm = PreOrderFormModel.getMappedFromForm(
					this.patientAppointmentView["patientOrderFormValue"]
				);
			else {
				this.patchPreOrderForm(this.patientAppointmentView);
			}
		} catch (error) {
			console.error(error);
		}
	}

  protected confirmAppointment(viewData: PatientAppointmentViewModel): void {
    if (viewData.appointment_confirm_status) {
      return
    }

   this.onConfirmAppointment.emit();
  }

	private flattenArray(ordersList: any[]) {
		return compact(flatten(ordersList));
	}

	private patchPreOrderForm(viewData: PatientAppointmentViewModel) {
		this.placedPatientOrderForm = PreOrderFormModel.getMappedForm(viewData.pre_order_request);
		this.placedPatientOrderForm.updateValueAndValidity();
	}
}
