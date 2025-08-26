import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Input, OnInit, ViewChild } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { getCurrentLocalDateTime, parseDate } from "@shared/functions";
import { IIpdDischargeSummaryForm } from "@shared/models/forms/ipd-discharge-summary.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { EMPTY, finalize, map, of } from "rxjs";
import { IPatientStatusOutput } from "./patient-status-output";
import { BaseComponent } from "@shared/components/base/base.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { DischargeType } from "@shared/enums/discharge-type.enum";
import { SelectComponent } from "@ui/controls/select/select.component";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { ActivatedRoute } from "@angular/router";

@Component({
	selector: "app-patient-status",
	templateUrl: "./patient-status.component.html",
	styleUrls: ["./patient-status.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientStatusComponent extends BaseComponent implements OnInit, IPatientStatusOutput {
	@Input({ required: true }) form: FormGroup<IIpdDischargeSummaryForm>;
  isViewOnly: boolean=false;

	@ViewChild("patientStatusOnDischargeSelect") private _patientStatusOnDischargeSelect: SelectComponent;

	protected dischargeTypeApi = (filter: ICommonFilters, search: string) => {
		return this._sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.DISCHARGE_TYPE }).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};
	protected patientStatusOnDischargeApi = (filter: ICommonFilters, search: string) => {
		if (!this.form.value.dischargeType) {
			return of([]);
		}

		return this._sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.PATIENT_DISCHARGE_STATUS }).pipe(
			map(res => {
				if (this.form.controls.deadDate.enabled) {
					return res.filter(element => (element.value as string).toLowerCase().includes("dead"));
				}

				return res.filter(element => !(element.value as string).toLowerCase().includes("dead"));
			}),
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};
	protected readonly admissionDate: string = parseDate(
		this._ipdRequestStateService.currentIPDAdmission?.admission_date!,
		"DD-MM-YYYY HH:mm"
	);
	protected readonly admissionTime: string = parseDate(
		this._ipdRequestStateService.currentIPDAdmission?.admission_date!,
		"DD-MM-YYYY HH:mm",
		"HH:mm"
	);
	protected readonly todayDate = getCurrentLocalDateTime();

	constructor(
		private _ipdRequestStateService: IPDRequestStateService,
		private _sharedWrapperService: SharedWrapperService,
		private _cdr: ChangeDetectorRef,
    private _activatedRoute: ActivatedRoute,
	) {
		super();
	}

	ngOnInit() {
    this.isViewOnly = this._activatedRoute.snapshot.data["isViewOnly"] ?? false;
  }

	public refreshView(): void {
		this._cdr.markForCheck();
	}

	protected dischargeDateChanges(): void {
		this.form.controls.dischargeTime.reset();
	}

	protected deadDateChanges(): void {
		this.form.controls.deadTime.reset();
	}

	protected dischargeTypeChanges(data: AutoCompleteOption<string>): void {
		if (data?.value === DischargeType.DEAD) {
			this.form.controls.deadDate.enable();
			this.form.controls.deadTime.enable();
		} else {
			this.form.controls.deadDate.reset();
			this.form.controls.deadTime.reset();
      this.form.controls.deadDate.disable();
			this.form.controls.deadTime.disable();
		}

		this.form.controls.patientStatusOnDischarge.reset();
		this._patientStatusOnDischargeSelect?.loadDataFromServer();
	}
}
