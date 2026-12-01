import { formatDate, formatLocalDate, getCurrentDateTime } from '@shared/functions';
import { CommonModule } from "@angular/common";
import { Component, OnInit } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { PatientInfoLayoutComponent } from "../patient-info-layout/patient-info-layout.component";
import { BaseComponent } from "@shared/components/base/base.component";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { OpdVisitStatusEnum } from "@shared/enums/appointment-status.enum";
import { OpdStaffType } from "@shared/enums/opd-staff.type";
import { ActivatedRoute, Router } from "@angular/router";
import { EmergencyFormComponent } from "./emergency-form/emergency-form.component";
import { AccidentFormComponent } from "./accident-form/accident-form.component";
import { FormBuilder, FormGroup } from "@angular/forms";
import { EmergencyAndAccidentCPRForm, EmergencyAndAccidentForm, EmergencyAndAccidentFormModel } from "@shared/models/forms/emergency-and-accident.form";
import { EmergencyAndAccidentWrapperService } from "@shared/services/local-services/wrapper/emergency-and-accident-wrapper.service";
import { EmergencyAndAccidentHttpService } from "@shared/services/local-services/http/emergency-and-accident-http.service";
import { EmergencyAndAccidentPayload } from "@shared/models/payload/emergency-and-accident.payload";
import { finalize, forkJoin } from "rxjs";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { IEmergencyAccidentFilter } from "@shared/models/interfaces/filters/IEmergencyAccidentFilter";
import { EmergencyCprComponent } from "./emergency-cpr/emergency-cpr.component";
import { EnumTypesApiEnum } from '@shared/enums/enum-types-api.enum';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';
import { IRadio } from '@ui/controls/input-radio/input-radio.interfaces';
import { SharedWrapperService } from '@shared/services/global-services/wrapper/shared-wrapper.service';
import { LoaderContentComponent } from '@ui/loaders/loader-content/loader-content.component';
import { EmergencyAndAccidentViewModel } from '@shared/models/view/emergency-and-accident.view';
import { DATE_PAYLOAD_FORMAT } from '@shared/constants/date-time';

@Component({
  selector: "app-emergency-and-accident",
  standalone: true,
  templateUrl: "./emergency-and-accident.component.html",
  styleUrl: "./emergency-and-accident.component.scss",
  imports: [
		CommonModule,
		TranslocoModule,

		PatientInfoLayoutComponent,
		EmergencyFormComponent,
		AccidentFormComponent,
		EmergencyCprComponent,
		LoaderContentComponent
	],
	providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "opd" },
		EmergencyAndAccidentHttpService,
		EmergencyAndAccidentWrapperService
	]
})
export class EmergencyAndAccidentComponent extends BaseComponent implements OnInit {
	public visitDetail: VisitViewModel;
	public isLoading: boolean;
  public isSaving: boolean;
	public opdVisitStatusEnum = OpdVisitStatusEnum;
	public opdStaffTypeEnum = OpdStaffType;
	public currentStaffType: string = OpdStaffType.NURSE;
	public isDoctor: boolean = false;
	public emergencyTypeEnum: AutoCompleteOption<string>[] = [];
	public priorityEnum: IRadio[] = [];
	public emergencyAndAccidentForm: FormGroup<EmergencyAndAccidentForm>;
	public emergencyAndAccidentViewModel: EmergencyAndAccidentViewModel;
	public visitStartDate: string;
	public visitStartTime: string;
	public isViewOnly: boolean = false;
  public todayDate = getCurrentDateTime(DATE_PAYLOAD_FORMAT);

	constructor(
		private _router: Router,
		private _opdRequestStateService: OPDRequestStateService,
		private _fb: FormBuilder,
		private _emergencyAndAccidentWrapperService: EmergencyAndAccidentWrapperService,
		private _utilityService: UtilityService,
		private _translocoService: TranslocoService,
		private _sharedWrapperService: SharedWrapperService,
		private _activatedRoute: ActivatedRoute,
	) {
		super();
	}

	ngOnInit(): void {
		if (this._router.url.includes("doctor-opd")) {
			this.isDoctor = true;
		}

		this.getEnumTypeData();
		this.emergencyAndAccidentForm = this._fb.group(new EmergencyAndAccidentForm());
		this.isViewOnly = this._activatedRoute.snapshot.data["isViewOnly"];

		this._opdRequestStateService._currentOPDVisit$.pipe(this.pickUntil()).subscribe(res => {
			if (res) {
				this.visitDetail = res;
				this.visitStartDate = formatLocalDate(this.visitDetail.nurseCheckInDate);
				this.visitStartTime = this.visitDetail.nurseCheckInTime;
				if (res?.isBillPaid) this.isViewOnly = true;

				this.currentStaffType = this._opdRequestStateService.getCurrentOpdStaffType();
				this.initEmergencyAndAccident();
			}
		});
	}

	private getEnumTypeData(): void {
		const typeEnumObs$ = this._sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.EMERGENCY_TYPE });
		const priorityEnumObs$ = this._sharedWrapperService.getEnumTypeRadioId({ enum_type: EnumTypesApiEnum.EMERGENCY_PRIORITY });

		forkJoin([typeEnumObs$, priorityEnumObs$])
			.pipe(
				this.pickFirstOrUntil()
			)
			.subscribe({
				next: ([typeEnumRes, priorityEnumRes]) => {
					this.emergencyTypeEnum = typeEnumRes ?? [];
					this.priorityEnum = priorityEnumRes ?? [];
				}
			})
	}

	private setDefaultFormValues(): void {
		this.emergencyAndAccidentForm.patchValue({
			patient_id: this.visitDetail.patientIdUlid,
			visit_id: this.visitDetail.visitIdUlid,
			start_date: this.visitStartDate,
			start_time: this.visitStartTime,
			arrived_by: this.visitDetail.arrivedById,
      end_date: this.todayDate
		});

		if(!this.emergencyAndAccidentForm.value.id) {
			const visitPriority = this.priorityEnum.find(_priority => _priority.label === this.visitDetail.severityValue);

			this.emergencyAndAccidentForm.controls.priority.setValue((visitPriority?.id ?? this.priorityEnum[0].id) as number);

		}
	}

	private initEmergencyAndAccident(): void {
		this.isLoading = true;
		const filter: IEmergencyAccidentFilter = {
			page_no: 1,
			page_size: 1,
			patient_id: this.visitDetail.patientIdUlid,
			visit_id: this.visitDetail.visitIdUlid
		};
		this._emergencyAndAccidentWrapperService
			.getEmergencyAndAccidentList(filter)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => this.isLoading = false)
			)
			.subscribe({
				next: res => {
					if(res?.content?.length) {
						this.emergencyAndAccidentViewModel = res.content[0];
						this.emergencyAndAccidentForm = EmergencyAndAccidentFormModel.mapToForm(res.content[0], this._fb);
					} else {
						this.setDefaultFormValues();
					}
				},
				error: err => {
					this.setDefaultFormValues();
					this._utilityService.displayErrorSnackbarWithMessage(err?.error?.data)
				}
			})
	}

	public onSaveAll(): void {
		if(this.emergencyAndAccidentForm.invalid) {
			this.emergencyAndAccidentForm.markAllAsTouched();
			this._utilityService.scrollToError();
			return;
		}

		this.isSaving = true;

		const mappedPayload = EmergencyAndAccidentPayload.mapFromFormModel(this.emergencyAndAccidentForm.getRawValue() as EmergencyAndAccidentFormModel);

		this._emergencyAndAccidentWrapperService
			.addUpdateEmergencyAccident(mappedPayload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => this.isSaving = false)
			)
			.subscribe({
				next: res => {
					const successMessage = this._translocoService.translate(mappedPayload?.id ? "data_updated_successfully" : "data_saved_successfully", {}, "opd");

					this._utilityService.showSnackBarCloseLabel(successMessage);
          this.initEmergencyAndAccident();
				},
				error: err => this._utilityService.displayErrorSnackbarWithMessage(err?.error?.data)
			})
	}
}
