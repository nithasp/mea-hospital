import { finalize, map, Observable, of } from "rxjs";
import { sortBy } from "lodash";
import { Country } from "ngx-mat-intl-tel-input/lib/model/country.model";

import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, ComponentRef, Inject, OnInit, ViewChild, ViewContainerRef } from "@angular/core";
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { DateFilterFn, MatCalendarCellCssClasses } from "@angular/material/datepicker";
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { TimeSlotComponent } from "@shared/components/wrapper/time-slot/time-slot.component";
import { DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT, TIME_PAYLOAD_FORMAT } from "@shared/constants/date-time";
import { DIALOG_WIDTH_LG } from "@shared/constants/utility";
import { AppointmentStatusV2Enum } from "@shared/enums/appointment-status-v2.enum";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { DutyTypeEnum } from "@shared/enums/schedule-master.enum";
import { VisitTypeEnum } from "@shared/enums/visit-types.enm";
import {
	dateClassFormatter,
	formatDate,
	formatDateTime,
	formatLocalDate,
	formatLocalDateTime,
	generateTimeSlots,
	getCurrentDateTime,
	getCurrentLocalDateTime,
	getLocalEndOfMonthByFormat,
	getStartOfMonth,
	isAfter,
	isBefore,
	isSame,
	roundToNearestSlot
} from "@shared/functions";
import {
	AppointmentManagementDetailForm,
	IAppointmentManagementDetailForm
} from "@shared/models/forms/appointment-management-detail.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { ISchedulePlanFilters } from "@shared/models/interfaces/filters/IScheduleMasterStaffFilters";
import { IDepartment } from "@shared/models/interfaces/http/IDepartment";
import { IHospital } from "@shared/models/interfaces/http/IHospital";
import { INurseStation } from "@shared/models/interfaces/http/INurseStation";
import { IDoctorInfo } from "@shared/models/interfaces/http/IStaff";
import { ScheduleAppointmentViewModal } from "@shared/models/view/schedule-appointment.view";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { AppointmentManagementHttpService } from "@shared/services/local-services/http/appointment-management-http.service";
import { PatientHttpService } from "@shared/services/local-services/http/patient-http.service";
import { ScheduleMasterHttpService } from "@shared/services/local-services/http/schedule-master-http.service";
import { AppointmentManagementWrapperService } from "@shared/services/local-services/wrapper/appointment-management-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { ScheduleMasterWrapperService } from "@shared/services/local-services/wrapper/schedule-master-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { InputTelComponent } from "@ui/controls/input-tel/input-tel.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IconComponent } from "@ui/icon/icon.component";
import { QrCodeComponent } from "@ui/qr-code/qr-code.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { AptCalendarLegendsComponent } from "@shared/components/feature/apt-calendar-legends/apt-calendar-legends.component";
import { AppointmentExistingPatientListComponent } from "../../../../scheduled/shared/appointment-existing-patient-list/appointment-existing-patient-list.component";
import { DeleteInputDialogWrapperComponent } from "@shared/components/wrapper/delete-input-dialog-wrapper/delete-input-dialog-wrapper.component";
import { AppointmentManagementPayload } from "@shared/models/payload/appointment-management.payload";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";

@Component({
	selector: "app-request-appointment-detail-dialog",
	templateUrl: "./request-appointment-dialog.component.html",
	styleUrls: ["./request-appointment-dialog.component.scss"],
	standalone: true,
	imports: [
		CommonModule,
		TranslocoModule,
		ReactiveFormsModule,
		DialogComponent,
		InputTextComponent,
		SelectComponent,
		InputDateComponent,
		InputTextareaComponent,
		InputTelComponent,
		InputRadioComponent,
		ButtonComponent,
		IconComponent,
		AppointmentExistingPatientListComponent,
		IsEmptyPipe,
		TimeSlotComponent,
		LoaderContentComponent
	],
	providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "appointmentManagement" },
		AppointmentManagementWrapperService,
		AppointmentManagementHttpService,
		PatientHttpService,
		ScheduleMasterWrapperService,
		ScheduleMasterHttpService
	],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class RequestAppointmentDialogComponent extends BaseComponent implements OnInit {
	@ViewChild("departmentSelect") private _departmentSelect: SelectComponent;
	@ViewChild("stationSelect") private _stationSelect: SelectComponent;
	@ViewChild("doctorSelect") private _doctorSelect: SelectComponent;
	@ViewChild("timeSlotSelect") private _timeSlotSelect: SelectComponent;

	protected isLoading = false;
	protected currentDate = getCurrentLocalDateTime();
	protected appointmentDetailForm: FormGroup<IAppointmentManagementDetailForm> = new FormGroup(
		new AppointmentManagementDetailForm()
	);
	protected hospitalListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = this.appointmentDetailForm.value.hospitalUuid
			? [this.appointmentDetailForm.value.hospitalUuid]
			: undefined;

		pageConfig.q.searches = {
			...pageConfig.q.searches,
			hospital: search
		};

		pageConfig.q.filters = {
			status: true
		}
		return this._hospitalWrapperService.getAllHospitalsForAutoComplete(pageConfig).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};
	protected departmentListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = this.appointmentDetailForm.value.departmentUuid
			? [this.appointmentDetailForm.value.departmentUuid]
			: undefined;

		pageConfig.q.filters = {
			parentMsoIdUlid: this.appointmentDetailForm.controls.hospitalUuid.value,
			department: search
		};

		if (!this.appointmentDetailForm.value.hospitalUuid) return of([]);

		return this._opdWrapperService.getDepartmentForAutoComplete(pageConfig).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};
	protected stationListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = this.appointmentDetailForm.value.stationUuid
			? [this.appointmentDetailForm.value.stationUuid]
			: undefined;

		pageConfig.q.filters = {
			facilityResourceType: this._data.facilityResourceType,
			status: true
		};

		if (this.appointmentDetailForm.controls.hospitalUuid.value)
			pageConfig.q.filters.hospital = this.appointmentDetailForm.controls.hospitalUuid.value;

		if (this.appointmentDetailForm.controls.departmentUuid.value)
      pageConfig.q.filters.departmentIdUlids = [this.appointmentDetailForm.controls.departmentUuid.value];

		return this._opdWrapperService.getAllNurseStationsForAutoComplete(pageConfig).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};
	protected doctorListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = this.appointmentDetailForm.value.doctorUuid
			? [this.appointmentDetailForm.value.doctorUuid]
			: undefined;

		pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };
		pageConfig.q.filters = { };

		if (this.appointmentDetailForm.controls.hospitalUuid.value)
			pageConfig.q.filters.hospital = this.appointmentDetailForm.controls.hospitalUuid.value;

		if (this.appointmentDetailForm.controls.departmentUuid.value)
      pageConfig.q.filters.department = this.appointmentDetailForm.controls.departmentUuid.value;

		return this._opdWrapperService.getAllDoctorListForAutocomplete(this._data.organizationUlid, pageConfig).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};
	protected titleListEng = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = this.appointmentDetailForm.value.titleId
			? [this.appointmentDetailForm.value.titleId]
			: undefined;

		pageConfig.q.searches = { ...pageConfig.q.searches, title: search };

		return this._autocompleteService.getMasterType(MasterDataEnum.INITIALS, pageConfig, "all", undefined, true).pipe(
			finalize(() => {
				this._cdr.markForCheck();
			})
		);
	};
	protected timeSlotListApi = (pageConfig: ICommonFilters, search: string) => {
		// const isTodayDate = this.appointmentDetailForm.value.appointmentDate
		// 	? isSame(
		// 			formatLocalDate(this.appointmentDetailForm.value.appointmentDate, DAYJS_DATE_FORMAT),
		// 			formatLocalDate(getCurrentLocalDateTime(), DAYJS_DATE_FORMAT)
		// 	  )
		// 	: false;
		// let updatedTimeSlot = [...this._timeSlotData];
		// updatedTimeSlot = this._timeSlotData.filter(item =>
		// 	isTodayDate ? getCurrentLocalDateTime("HH:mm") < item.data.endTime : true
		// );

		const customFilter: ISchedulePlanFilters = {
			is_active: 1,
			date_range: {
				type: "exact",
				date: this.appointmentDetailForm.value.appointmentDate
					? formatLocalDateTime(this.appointmentDetailForm.value.appointmentDate!, DAYJS_DATE_FORMAT)
					: getCurrentDateTime("DD-MM-YYYY").toString()
			},
			department_uuid: this.appointmentDetailForm.value.departmentUuid ?? undefined,
			doctor_uuid: this.appointmentDetailForm.value.doctorUuid
				? [this.appointmentDetailForm.value.doctorUuid!]
				: undefined,
			station_uuid: this.appointmentDetailForm.value.stationUuid
				? this.appointmentDetailForm.value.stationUuid
				: undefined
		};

		let obs$: Observable<any> = of([]);

		if (this.appointmentDetailForm.value.doctorUuid) {
			obs$ = this._scheduleMasterWrapperService.getScheduledAppointmentList(customFilter);
		} else if (this.appointmentDetailForm.value.stationUuid) {
			obs$ = this._scheduleMasterWrapperService.getScheduledStation(customFilter);
		}

		return obs$.pipe(
			finalize(() => {
				this._cdr.markForCheck();
			}),
			map((res, index) => {
				let timeSlotList = [];
				const sortedResponse = res.sort(
					(a: { service_date: any; start_time: any }, b: { service_date: any; start_time: any }) => {
						if (isAfter(a.start_time, b.start_time)) return -1;
						else if (isBefore(a.start_time, b.start_time)) return 1;
						else return 0;
					}
				);
				// if (!res.length) timeSlotList.push(...generateTimeSlots("00:00", "24:00", "00:15", []));

				for (const item of sortedResponse) {
					const timeRange = item.slot_duration?.name
						? `00:${item.slot_duration?.name.replace(" Minutes", "")}`
						: "00:15";

					let itemStartTime = item.start_time ? formatDateTime(item.start_time, TIME_PAYLOAD_FORMAT) : "00:00";
					const serviceDate = item?.service_date ? formatLocalDate(item?.service_date, DATE_PAYLOAD_FORMAT) : null;
					const currentLocalDate = getCurrentLocalDateTime(DATE_PAYLOAD_FORMAT);
					const currentLocalTime = getCurrentLocalDateTime(TIME_PAYLOAD_FORMAT);

					if (serviceDate && currentLocalDate && isSame(serviceDate, currentLocalDate)) {
						itemStartTime = roundToNearestSlot(currentLocalTime, timeRange);
					}

					timeSlotList.push(
						...generateTimeSlots(
							itemStartTime,
							item.end_time ? formatDateTime(item.end_time, TIME_PAYLOAD_FORMAT) : "24:00",
							timeRange,
							[],
							undefined,
							item
						)
					);
				}

				timeSlotList = timeSlotList.map((e, i) => {
					return { ...e, id: i + 1 };
				});

				if (
					this.appointmentDetailForm.value.appointmentStartTime &&
					this.appointmentDetailForm.value.appointmentEndTime
				) {
					const timeSlotIdMatchedAppointmentTime = timeSlotList.find(
						element =>
							element.data.start_time === this.appointmentDetailForm.value.appointmentStartTime &&
							element.data.end_time === this.appointmentDetailForm.value.appointmentEndTime
					);

					if (timeSlotIdMatchedAppointmentTime) {
						this.appointmentDetailForm.controls.appointmentTimeSlot.setValue(timeSlotIdMatchedAppointmentTime.id);

						this.appointmentDetailForm.controls.scheduleId.setValue(timeSlotIdMatchedAppointmentTime.id);
					}
				}

				const sortedTimeSlot = sortBy(timeSlotList, item => item.data.start_time);

				const updatedSlots = sortedTimeSlot.map(row => {
					const curBookedSlot = row.data.metaData.booked_patient.find(
						(item: any) => item.start_time === row.data.start_time && item.end_time === row.data.end_time
					);
					row.data.filled_count = row.data?.metaData?.allowed_patients;
					row.data.available_count = curBookedSlot?.count ?? 0;

					row.data.status = "text-primary-default";

					if (row.data.metaData?.allow_over_book && row.data.available_count > row.data.filled_count) {
						row.data.status = "text-yellow-default";
					}

					if (!row.data.metaData?.allow_over_book && row.data.filled_count > 0 && row.data.available_count === row.data.filled_count) {
						row.data.status = "text-warn-default";
					}

					if (row.data.filled_count === row.data.available_count && !row.data?.metaData?.allow_over_book) {
						row.disabled = true;
					}
					return row;
				});

				return updatedSlots;
			})
		);
	};

	protected appointmentTypeListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = this.appointmentDetailForm.value.appointmentType
			? [this.appointmentDetailForm.value.appointmentType]
			: undefined;

		return this._sharedWrapperService
			.getEnumType({
				enum_type: EnumTypesApiEnum.APPOINTMENT_TYPE
			})
			.pipe(
				finalize(() => {
					this._cdr.markForCheck();
				})
			);
	};
	protected mode: MODE;
	protected currentAppointmentId: number;
	protected appointmentData: IAddUpdateViewAppointmentDetailDialogInput;
	protected currentAppointmentStatus: string | null;
	protected filterDate: DateFilterFn<Date | null>;
	protected dateClass: (date: Date) => MatCalendarCellCssClasses;
	public datePickerFooter: ComponentRef<AptCalendarLegendsComponent>;

	protected readonly isReCreate: boolean = false;
	protected readonly AppointmentStatusV2Enum = AppointmentStatusV2Enum;
	protected readonly MODE = MODE;
	protected readonly PATIENT_TYPE = PATIENT_TYPE;
	protected readonly patientTypeChoices: IRadio[] = [
		{
			value: PATIENT_TYPE.TEMP,
			label$: this._translocoService.selectTranslate("new_patients", {}, "appointmentManagement")
		},
		{
			value: PATIENT_TYPE.EXISTING,
			label$: this._translocoService.selectTranslate("existing_patients", {}, "appointmentManagement")
		}
	];

	private _personDetailUuid: string;
	private _isScheduleChanged: boolean = false;
	private curMonthSchedule: ScheduleAppointmentViewModal[] = [];
	patientId: any;
	cancelReasonControl = new FormControl<string | null>(null);
	private confirmStatus?: AutoCompleteOption<any>;

	constructor(
		public _matDialogRef: MatDialogRef<RequestAppointmentDialogComponent>,
		private _matDialog: MatDialog,
		private _appointmentManagementWrapperService: AppointmentManagementWrapperService,
		private _hospitalWrapperService: HospitalWrapperService,
		private _opdWrapperService: OpdWrapperService,
		private _utilityService: UtilityService,
		private _autocompleteService: AutocompleteService,
		private _sharedWrapperService: SharedWrapperService,
		private _cdr: ChangeDetectorRef,
		private _viewContainerRef: ViewContainerRef,
		private _translocoService: TranslocoService,
		private _scheduleMasterWrapperService: ScheduleMasterWrapperService,
		@Inject(MAT_DIALOG_DATA) private _data: any
	) {
		super();

		this.isReCreate = _data.isRecreate ?? false;

		this._getAppointmentSourceEnum();
		this._getAppointmentStatusEnum();

		this.appointmentDetailForm.controls.organizationUuid.setValue(this._data.organizationUlid);
		this.appointmentDetailForm.controls.hospitalUuid.setValue(this._data?.hospitalUuid ?? null);
		this.appointmentDetailForm.controls.departmentUuid.setValue(this._data.departmentUuid as string);
		this.appointmentDetailForm.controls.stationUuid.setValue(this._data.stationUuid as string);

		if (_data.appointmentId) {
			this.mode = _data.mode ?? MODE.UPDATE;
			this.currentAppointmentId = _data.appointmentId;
			this._getAppointment(_data.appointmentId, _data.patientUuid!);
		} else {
			this.mode = MODE.CREATE;
			this.appointmentData = this._data;
			this.initializeFormWithData(this.appointmentData);
		}
	}

	ngOnInit(): void {
		this.patientId = this._data.patientId;
		this.datePickerFooter = this._viewContainerRef.createComponent(AptCalendarLegendsComponent);
	}

	private initializeFormWithData(appointmentData: IAddUpdateViewAppointmentDetailDialogInput): void {
		this.appointmentDetailForm.controls.appointmentDate.setValue(appointmentData?.appointmentDate);
		this.appointmentDetailForm.controls.doctorUuid.setValue(appointmentData?.doctorUuid ?? null);
		this.appointmentDetailForm.controls.doctorName.setValue(appointmentData?.doctorName ?? null);
		this.appointmentDetailForm.controls.departmentUuid.setValue(appointmentData?.departmanetUuid ?? null);
		this.appointmentDetailForm.controls.departmentName.setValue(appointmentData?.departmanetName ?? null);
		this.appointmentDetailForm.controls.stationUuid.setValue(appointmentData?.stationUuid ?? null);
		this.appointmentDetailForm.controls.stationName.setValue(appointmentData?.stationName ?? null);
		this.appointmentDetailForm.controls.hospitalUuid.setValue(appointmentData?.hospitalUuid ?? null);
		this.appointmentDetailForm.controls.hospitalName.setValue(appointmentData?.hospitalName ?? null);
		this.appointmentDetailForm.controls.appointmentStartTime.setValue(appointmentData?.appointmentTimeStart ?? null);
		this.appointmentDetailForm.controls.appointmentEndTime.setValue(appointmentData?.appointmentTimeEnd ?? null);
		this.appointmentDetailForm.controls.stationContactNo.setValue(appointmentData?.stationContactNumber ?? null);
		this.monthChanged(getStartOfMonth(undefined, "DD-MM-YYYY"));
	}

	protected hospitalSelectionChanges(data?: AutoCompleteOption<IHospital>): void {
		this.appointmentDetailForm.controls.hospitalName.setValue(data?.value as string);
		this.appointmentDetailForm.controls.departmentUuid.reset();
		this.appointmentDetailForm.controls.departmentName.reset();
		this.appointmentDetailForm.controls.stationUuid.reset();
		this.appointmentDetailForm.controls.stationName.reset();

		this._isScheduleChanged = true;

		this._loadDataAllSelects();
	}

	protected departmentSelectionChanges(data?: AutoCompleteOption<IDepartment>): void {
		this.appointmentDetailForm.controls.departmentName.setValue(data?.value as string);
		// this.appointmentDetailForm.controls.stationUuid.reset();
		// this.appointmentDetailForm.controls.stationName.reset();

		this._isScheduleChanged = true;

		this._stationSelect.loadDataFromServer();
		this._doctorSelect.loadDataFromServer();
		this._timeSlotSelect.loadDataFromServer();
	}

	protected stationSelectionChanges(data?: AutoCompleteOption<INurseStation>): void {
		this._isScheduleChanged = true;
		this.appointmentDetailForm.controls.stationName.setValue(data?.value as string);
		this._timeSlotSelect.loadDataFromServer();
		this.appointmentDetailForm.controls.stationContactNo.setValue(data?.data?.phoneNum as string);
		this.monthChanged(getStartOfMonth(undefined, "DD-MM-YYYY"));

		if (!data) {
			this.appointmentDetailForm.controls.doctorUuid.addValidators(Validators.required);
		} else {
			this.appointmentDetailForm.controls.doctorUuid.removeValidators(Validators.required);
		}
	}

	protected doctorSelectionChanges(data?: AutoCompleteOption<IDoctorInfo>): void {
		this._isScheduleChanged = true;
		this.appointmentDetailForm.controls.doctorName.setValue(data?.value as string);
		this._timeSlotSelect.loadDataFromServer();
		this.appointmentDetailForm.controls.appointmentTimeSlot.markAsTouched();
		this.appointmentDetailForm.controls.scheduleId.markAsTouched();
		this.appointmentDetailForm.controls.appointmentStartTime.markAsTouched();
		this.appointmentDetailForm.controls.appointmentEndTime.markAsTouched();
		this.appointmentDetailForm.controls.appointmentTimeSlot.updateValueAndValidity();
		this.appointmentDetailForm.controls.scheduleId.updateValueAndValidity();
		this.appointmentDetailForm.controls.appointmentStartTime.updateValueAndValidity();
		this.appointmentDetailForm.controls.appointmentEndTime.updateValueAndValidity();

		this.monthChanged(getStartOfMonth(undefined, "DD-MM-YYYY"));

		if (!data) {
			this.appointmentDetailForm.controls.stationUuid.addValidators(Validators.required);
		} else {
			this.appointmentDetailForm.controls.stationUuid.removeValidators(Validators.required);
		}
	}

	protected onDateChanges(data?: any): void {
		this._isScheduleChanged = true;
		this.appointmentDetailForm.controls.appointmentTimeSlot.reset();
		this.appointmentDetailForm.controls.appointmentStartTime.reset();
		this.appointmentDetailForm.controls.appointmentEndTime.reset();
		this.appointmentDetailForm.controls.scheduleId.reset();
		this._timeSlotSelect.loadDataFromServer();
	}

	protected appointmentTimeSlotChanges(data: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		if (data) {
			this.appointmentDetailForm.controls.appointmentStartTime.patchValue(
				(data as AutoCompleteOption<any>).data.start_time
			);
			this.appointmentDetailForm.controls.appointmentEndTime.patchValue(
				(data as AutoCompleteOption<any>).data.end_time
			);
			this.appointmentDetailForm.controls.scheduleId.patchValue((data as AutoCompleteOption<any>).data.metaData?.id);
			this._isScheduleChanged = true;
		}
	}

	protected titleChanges(data?: AutoCompleteOption<IMasterData>): void {
		this.appointmentDetailForm.controls.titleName.setValue(data?.thaiValue as string);
	}

	protected setCountryCodeForPhoneNumber(selectedCountry: Country) {
		this.appointmentDetailForm.controls.phoneNumberCountryCode.patchValue(selectedCountry.dialCode);
	}

	protected onClose(value?: any): void {
		this._matDialogRef.close(value);
	}

	public submit(type: "save" | "confirm"): void {
		this.appointmentDetailForm.markAllAsTouched();
		if (this.appointmentDetailForm.invalid) {
			return;
		}
		this._cdr.markForCheck();
		this.appointmentDetailForm.controls.patientName.setValue(
			`${this.appointmentDetailForm.value.titleName} ${this.appointmentDetailForm.value.firstName} ${this.appointmentDetailForm.value.lastName}`
		);

		this._updateAppointment(type);
	}


	protected onEdit(): void {
		if (this.isReCreate) {
			this.mode = MODE.CREATE;
			return;
		} else {
			this.mode = MODE.UPDATE;
		}

		setTimeout(() => {
			this.monthChanged(getStartOfMonth(this.appointmentDetailForm.value.appointmentDate ?? undefined, "DD-MM-YYYY"));
		}, 0);
	}

	protected monthChanged(event: string | null) {
		if (!event) return;

		const customFilter: ISchedulePlanFilters = {
			is_active: 1,
			date_range: {
				type: "range",
				date_from: event,
				date_to: getLocalEndOfMonthByFormat(event, "DD-MM-YYYY", "DD-MM-YYYY")
			},
			department_uuid: this.appointmentDetailForm.value.departmentUuid ?? undefined,
			doctor_uuid: this.appointmentDetailForm.value.doctorUuid
				? [this.appointmentDetailForm.value.doctorUuid!]
				: undefined,
			station_uuid: this.appointmentDetailForm.value.stationUuid
				? this.appointmentDetailForm.value.stationUuid
				: undefined
		};

		let scheduleObs$: Observable<any>;

		if (this.appointmentDetailForm.value.doctorUuid) {
			scheduleObs$ = this._scheduleMasterWrapperService.getScheduledAppointmentList(customFilter);
		} else if (this.appointmentDetailForm.value.stationUuid) {
			scheduleObs$ = this._scheduleMasterWrapperService.getScheduledStation(customFilter);
		} else {
			return;
		}

		scheduleObs$.pipe(this.pickFirstOrUntil()).subscribe({
			next: res => {
				this.curMonthSchedule = res ?? [];
				this._cdr.markForCheck();
				this.filterDate = this.createDateFilterFunction();
				this.dateClass = this.createDateClassFunction();
			}
		});
	}

	private _getAppointment(appointmentId: number, patientUuid: string): void {
		this.isLoading = true;
		this._appointmentManagementWrapperService
			.getAppointmentManagementById(appointmentId, patientUuid)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
					this._cdr.markForCheck();
				})
			)
			.subscribe({
				next: res => {
					this.currentAppointmentStatus = res.appointmentStatus.name;
					this.appointmentDetailForm = new FormGroup(AppointmentManagementDetailForm.mapFromViewModel(res));
					this._loadDataAllSelects();
					this._personDetailUuid = res.personDetailUuid!;
					this.monthChanged(
						getStartOfMonth(this.appointmentDetailForm.value.appointmentDate ?? undefined, "DD-MM-YYYY")
					);
				},
				error: err => this._utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private _loadDataAllSelects(): void {
		this._departmentSelect?.loadDataFromServer();
		this._stationSelect?.loadDataFromServer();
		this._doctorSelect?.loadDataFromServer();
		this._timeSlotSelect?.loadDataFromServer();
	}

	public setNurseStationInitialValue(data: any) {
		this.appointmentDetailForm.controls.stationName.setValue(data?.value);
		if (!this.appointmentDetailForm.controls.stationContactNo.value) {
			this.appointmentDetailForm.controls.stationContactNo.setValue(data?.data?.phoneNum as string);
		}
	}

	private _updateAppointment(type: "save" | "confirm") {
		this.isLoading = true;

		const payload = AppointmentManagementPayload.mapFromFormModel(
			this.appointmentDetailForm.value,
			this._data.registrationStatusId,
			type === "confirm" ? AppointmentStatusV2Enum.SCHEDULED : AppointmentStatusV2Enum.REQUESTED
		);

		this._appointmentManagementWrapperService
			.updateAppointmentOfExistingPatient(this._data.appointmentId!, {
				...payload,
			})
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
				})
			)
			.subscribe({
				next: response => {
					const message = this._translocoService.translate("appointment_updated_successfully", {}, "opd");
					this._utilityService.showSnackBarCloseLabel(message);
					this.onClose(true);
				},
				error: err => {
					this._utilityService.displayErrorSnackbarWithMessage(err.error.data);
					this.isLoading = false;
				}
			});
	}

	formatAppendDelimiterTitle(sourceA: string | undefined, SourceB: string): string {
		return sourceA ? `${sourceA} | ${SourceB}` : SourceB;
	}

	private _getAppointmentSourceEnum(): void {
		this._sharedWrapperService
			.getEnumType({ enum_type: EnumTypesApiEnum.APPOINTMENT_SOURCE })
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					const appointmentSourceId = res.find(element => element.value === VisitTypeEnum.APPOINTMENT_MANAGEMENT);

					if (appointmentSourceId)
						this.appointmentDetailForm.controls.appointmentSource.setValue(appointmentSourceId.id);
				},
				error: err => this._utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private _getAppointmentStatusEnum(): void {
		this._sharedWrapperService
			.getEnumType({ enum_type: EnumTypesApiEnum.APPOINTMENT_STATUS })
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					this.confirmStatus = res.find(_enum => _enum.value === AppointmentStatusV2Enum.SCHEDULED);
				},
				error: err => this._utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private createDateFilterFunction() {
		return (d: Date | null): boolean => {
			if (!d) return true;
			const curDate = formatDate(d);

			const isDateAvailable = this.curMonthSchedule.findIndex(
				row => isSame(row.service_date, curDate) && row.duty_type?.name !== DutyTypeEnum.OFF_DUTY
			);

			return isDateAvailable > -1;
		};
	}

	private createDateClassFunction() {
		return dateClassFormatter(this.curMonthSchedule);
	}

	public onReject() {
		this._matDialog
			.open(DeleteInputDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH_LG,
				data: {
					icon: "cancel",
					showConfirmIcon: false,
					confirmColorBtn: "primary",
					confirmText: this._translocoService.translate("reject", {}, "appointmentManagement"),
					isNote: true,
					cancelButtonConfig: {
						cancelBtnText: this._translocoService.translate("reject", {}, "appointmentManagement"),
						showCancelBtnIcon: true,
						cancelBtnIcon: "cancel"
					},
					description: this._translocoService.selectTranslate(
						"are_you_sure_you_want_to_reject",
						{},
						"appointmentManagement"
					),
					reasonControl: this.cancelReasonControl,
					title: this._translocoService.selectTranslate(
						"reject_request",
						{},
						"appointmentManagement"
					),
					deleteActionCallback: () => this.rejectAppointment(this._data.appointmentId),
					successMessage: this._translocoService.translate(
						"appointment_rejected_successfully",
						{},
						"appointmentManagement"
					)
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
					if (response) {

					}
					this.cancelReasonControl = new FormControl(null, [Validators.required]);
				}
			});
	}

	private rejectAppointment(id: number): Observable<any> {
		const payload = { note: (this.cancelReasonControl.value?.toString() ?? '') };
		return this._appointmentManagementWrapperService.rejectAppointment(id, payload);
	}

	toggleMode(): void {
		if (this.mode === MODE.VIEW) {
			this.mode = MODE.EDIT;
		} else if (this.mode === MODE.EDIT || this.mode === MODE.UPDATE) {
			this.mode = MODE.VIEW;
		}
	}

	saveEdit(): void {
		if(this.mode === MODE.VIEW) {
			this.mode = MODE.EDIT;
		} else {
			this.submit('save');
		}
	}

	saveConfirm(): void {
		this.appointmentDetailForm.markAllAsTouched();
		if (this.appointmentDetailForm.invalid) {
			this.mode = MODE.EDIT;
		} else {
			this.submit('confirm');
		}
	}
}

export interface IAddUpdateViewAppointmentDetailDialogInput {
	appointmentId?: number;
	patientUuid?: string;
	facilityResourceType?: number;
	stationType?: number;
	organizationUlid: string;
	registrationStatusId?: number;
	mode?: MODE;
	hospitalUuid?: string;
	hospitalName?: string;
	departmanetUuid?: string;
	departmanetName?: string;
	stationUuid?: string;
	stationName?: string;
	doctorUuid?: string;
	doctorName?: string;
	appointmentDate?: any;
	appointmentTimeStart?: any;
	appointmentTimeEnd?: any;
	isRecreate?: boolean;
	startTime?: string;
	endTime?: string;
	scheduleId?: number;
	stationContactNumber?: string | null;
}

export enum MODE {
	CREATE = "CREATE",
	UPDATE = "UPDATE",
	VIEW = "VIEW",
	EDIT = "EDIT"
}

export enum PATIENT_TYPE {
	TEMP = "TEMP",
	EXISTING = "EXISTING"
}
