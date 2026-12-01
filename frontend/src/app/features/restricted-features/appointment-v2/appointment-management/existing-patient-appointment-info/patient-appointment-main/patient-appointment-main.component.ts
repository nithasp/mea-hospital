import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, ViewChild } from "@angular/core";
import { FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Params, Router } from "@angular/router";
import { TranslocoService, TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { LanguagePrintModelComponent } from "@shared/components/feature/language-print-model/language-print-model.component";
import { DAYJS_DATE_FORMAT } from "@shared/constants/date-time";
import {
	DEFAULT_PAGE_SIZE,
	DIALOG_WIDTH_LG,
	DIALOG_WIDTH_XL,
	MODAL_WIDTH,
	MODAL_WIDTH_SM
} from "@shared/constants/utility";
import { AppointmentStatusV2Enum } from "@shared/enums/appointment-status-v2.enum";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { RegistrationStatusEnum } from "@shared/enums/registration-status.enum";
import { VisitTypeEnum } from "@shared/enums/visit-types.enm";
import { formatLocalDateTime, formatTime, getCurrentDateTime, getCurrentLocalDateTime, isAfter, parseDate, strToBoolean } from "@shared/functions";
import {
	AppointmentManagementPatientAppointmentForm,
	AppointmentManagementPatientAppointmentFormModel
} from "@shared/models/forms/appointment-management-patient-appointment.form";
import { PreOrderFormModel } from "@shared/models/forms/appointment-pre-order.form";
import { PatientOrderForm } from "@shared/models/forms/patient-order.form";
import { IPatientAppointmenrFilter } from "@shared/models/interfaces/filters/IPatientAppointmentFilter";
import { AppointmentManagementPayload } from "@shared/models/payload/appointment-management.payload";
import { PatientAppointmentPayload } from "@shared/models/payload/patient-appointment.payload";
import { AppointmentManagementViewModel } from "@shared/models/view/appointment-management.view";
import { PatientAppointmentViewModel } from "@shared/models/view/patient-appointment.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { AppointmentManagementWrapperService } from "@shared/services/local-services/wrapper/appointment-management-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { catchError, switchMap, finalize, filter, Subject, forkJoin, of, Observable, map, EMPTY, timer } from "rxjs";
import { CancelAppointmentDialogComponent } from "../../scheduled/shared/cancel-appointment-dialog/cancel-appointment-dialog.component";
import { RescheduleDialogComponent } from "../../scheduled/shared/reschedule-dialog/reschedule-dialog.component";
import { AppointmentCreateFormComponent } from "../appointment-create-form/appointment-create-form.component";
import {
	CheckDuplicateAppointmentDialogComponent,
	ICheckDuplicateAppointmentDialogInput
} from "../shared/check-duplicate-appointment-dialog/check-duplicate-appointment-dialog.component";
import {
	CheckSameDateAppointmentDialogComponent,
	ICheckSameDateAppointmentDialogInput
} from "../shared/check-same-date-appointment-dialog/check-same-date-appointment-dialog.component";
import { PatientAppointmentMainHelper } from "./patient-appointment-main.helper";
import { PatientAppointmentStatusEnum } from "@shared/enums/patient-appointment.enum";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { IAppointmentManagementFilters } from "@shared/models/interfaces/filters/IAppointmentManagementFilters";
import { PatientAppointmentWrapperService } from "@shared/services/local-services/wrapper/patient-appointment-wrapper.service";
import { IFiltersComboConfig } from "@shared/models/interfaces/computed/IFiltersCombo";
import { orderBy, sortBy } from "lodash";

@Component({
	selector: "app-patient-appointment-main",
	templateUrl: "./patient-appointment-main.component.html",
	styleUrls: ["./patient-appointment-main.component.scss"],
	changeDetection: ChangeDetectionStrategy.Default,
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class PatientAppointmentMainComponent extends BaseComponent implements OnInit, OnDestroy {
	@ViewChild(AppointmentCreateFormComponent)
	private _addDurationWIthFormatppointmentCreateFormTemplate: AppointmentCreateFormComponent;

	public formState$: Subject<{ isReset?: boolean; isUpdate?: boolean }> = new Subject<{
		isReset?: boolean;
		isUpdate?: boolean;
	}>();

	// public visitDetail: VisitViewModel;
	public patientAppointmentForm: FormGroup<AppointmentManagementPatientAppointmentForm>;
	public patientOrderForm: FormGroup<PatientOrderForm>;
	public filterPastControl: FormControl<boolean | null> = new FormControl(true);
	public filterUpcomingControl: FormControl<boolean | null> = new FormControl(true);

	public patientAppointmentsByVisitUpcomingList: Array<PatientAppointmentViewModel> = [];
	public patientAppointmentsByVisitPastList: Array<PatientAppointmentViewModel> = [];
	protected selectedAppointment: PatientAppointmentViewModel | undefined;

	public appointmentTypeOptions: Array<AutoCompleteOption<any>>;
	public appointmentSourceOptions: Array<AutoCompleteOption<any>>;
	public leadSourceOptions: Array<AutoCompleteOption<any>>;
	public selectedPatientAppIndex: number = -1;
	private _pageConfig: IAppointmentManagementFilters = {
		page_no: 1,
		page_size: 9999999,
		sort_as: "asc",
		sort_on: "appointment_date"
	};
	public loadingListTable = false;

	protected isLoading: boolean = false;
	protected isLoadingContent: boolean = false;
	protected isView = false;
	protected resetBtnFilter = { value: false };
	protected filtersComboList$: Observable<IFiltersComboConfig[]> = timer(0).pipe(
		switchMap(() => this._patientAppointmentMainHelper.getComboFilter())
	);

	protected readonly AppointmentStatusV2Enum = AppointmentStatusV2Enum;
	protected readonly statusColor: Map<string, StatusEnum> = new Map(
		Object.entries({
			[PatientAppointmentStatusEnum.SCHEDULED]: StatusEnum.primary,
			[PatientAppointmentStatusEnum.RESCHEDULED]: StatusEnum.danger,
			[PatientAppointmentStatusEnum.VISITED]: StatusEnum.success,
			[PatientAppointmentStatusEnum.MISSED]: StatusEnum.missed,
			[PatientAppointmentStatusEnum.CANCELLED]: StatusEnum.error
		})
	);
	protected readonly StatusEnum = StatusEnum;

	private _registrationStatusId: number = 0;
	private _selectedAppointmentId: string | undefined;
	private _defaultAppointmentStatusFilter: Array<number> = [];

	private readonly _patientIdUlid: string;

	constructor(
		public fb: FormBuilder,
		private _translocoService: TranslocoService,
		private _sharedWrapperService: SharedWrapperService,
		private _appointmentManagementWrapperService: AppointmentManagementWrapperService,
		private _utilityService: UtilityService,
		private _matDialog: MatDialog,
		private _router: Router,
		private _activatedRoute: ActivatedRoute,
		private _patientAppointmentMainHelper: PatientAppointmentMainHelper,
		private patientAppointmentWrapperService: PatientAppointmentWrapperService
	) {
		super();

		this.isView = strToBoolean(_activatedRoute.snapshot.queryParams["isViewMode"]);
		this._patientIdUlid = _activatedRoute.snapshot.params["id"];
		this._selectedAppointmentId = _activatedRoute.snapshot.queryParams["appointmentId"];
		this.patientOrderForm = this.fb.group(new PatientOrderForm());
		this.patientAppointmentForm = this.fb.group<AppointmentManagementPatientAppointmentForm>(
			new AppointmentManagementPatientAppointmentForm()
		);

		if (this._patientAppointmentMainHelper.currentValue()) {
			this.editEventEmit(this._patientAppointmentMainHelper.currentValue()!);
			this._patientAppointmentMainHelper.reset();
		}
	}

	ngOnInit() {
		// this.visitDetail = this.opdWrapperService.getCurrentVisit();
		this._getAppointments();
		this._getAppointmentEnum();

    this._activatedRoute.queryParams.pipe(this.pickUntil()).subscribe(queryParams => {
      this.isView = strToBoolean(queryParams["isViewMode"]);
      this._selectedAppointmentId = queryParams["appointmentId"];
    })
	}

	override ngOnDestroy() {
		this.unsubscribe$.next();
		this.unsubscribe$.complete();

		this._appointmentManagementWrapperService.currentSelectedExistingPatientData = undefined;
	}

	protected handleComboFilters(filtersData: any) {
		this._pageConfig.appointment_type = filtersData.appointmentType
			?.filter((element: { checked: boolean }) => element.checked === true)
			.map((element: { value: any }) => element.value);
		this._pageConfig.appointment_status = filtersData.scheduleStatus
			?.filter((element: { checked: boolean }) => element.checked === true)
			.map((element: { value: any }) => element.value);
		this._pageConfig.hospital_uuid = filtersData.hospital ?? undefined;
		this._pageConfig.department_uuid = filtersData.department ?? undefined;
		this._pageConfig.station_uuid = filtersData.station ?? undefined;
		this._pageConfig.doctor_uuid = filtersData.doctor ?? undefined;
		this._pageConfig.patient_registration_status = filtersData.registrationStatus
			?.filter((element: { checked: boolean }) => element.checked === true)
			.map((element: { value: any }) => element.value);
		this._pageConfig.appointment_confirm_status = filtersData.confirmationStatus
			?.filter((element: { checked: boolean }) => element.checked === true)
			.map((element: { value: any }) => element.value);

		this._pageConfig.appointment_type = this._pageConfig.appointment_type?.length
			? this._pageConfig.appointment_type
			: undefined;
		this._pageConfig.appointment_status = this._pageConfig.appointment_status?.length
			? this._pageConfig.appointment_status
			: this._defaultAppointmentStatusFilter;
		this._pageConfig.patient_registration_status = this._pageConfig.patient_registration_status?.length
			? this._pageConfig.patient_registration_status
			: undefined;
		this._pageConfig.appointment_confirm_status = this._pageConfig.appointment_confirm_status?.length
			? this._pageConfig.appointment_confirm_status
			: undefined;

		this._getAppointments();
	}

	protected onAppointmentCardClick(data: PatientAppointmentViewModel): void {
		const isSameCardClicked = this.selectedAppointment?.id === data.id;

		const queryParams: Params = { appointmentId: isSameCardClicked ? null : data.id, isViewMode: (data.appointment_status.name === AppointmentStatusV2Enum.CANCELLED || data.appointment_status.name === AppointmentStatusV2Enum.VISITED) };

		this._router.navigate([], {
			relativeTo: this._activatedRoute,
			queryParams,
			queryParamsHandling: "merge"
		});

		this.formState$.next({ isReset: true });

		if (isSameCardClicked) {
			this.selectedAppointment = undefined;
			// this.isView = true;

			return;
		}

		this._selectedAppointmentId = data.id.toString();
		this.selectedAppointment = undefined;
		this.isLoadingContent = true;

		setTimeout(() => {
			this.selectedAppointment = data;
			this.isLoadingContent = false;
			this.editEventEmit(data);
		}, 0);
	}

	protected onBack(): void {
		this.navigateToListingWithPageState(this._router, ["../../scheduled/schedule-list"], {
			relativeTo: this._activatedRoute
		});
	}

	protected submitPatientAppointment(data: {
		payload: PatientAppointmentPayload;
		patientOrderFormValue: any;
		isDateTimeEdit: boolean;
	}): void {
		const {
			doctor_uuid,
			doctor_name,
			station_uuid,
			hospital_uuid,
			hospital_name,
			department_name,
			department_uuid,
			station_name,
			appointment_date,
			appointment_start_time,
			appointment_end_time,
			patient_id
		} = this.patientAppointmentForm.value;

		const appointmentDate: string = formatLocalDateTime(appointment_date!, DAYJS_DATE_FORMAT);
		const startTime: string = formatTime(appointment_start_time!);
		const endTime: string = formatTime(appointment_end_time!);
		const isOriginalDateTime: boolean =
			this.selectedAppointment?.doctor_uuid === doctor_uuid &&
			this.selectedAppointment?.station_uuid === station_uuid &&
			this.selectedAppointment?.hospital_uuid === hospital_uuid &&
			this.selectedAppointment?.department_uuid === department_uuid &&
			this.selectedAppointment?.appointment_date === appointmentDate &&
			this.selectedAppointment?.appointment_start_time === startTime &&
			this.selectedAppointment?.appointment_end_time === endTime;
		const isRecreateCase = this.selectedAppointment?.appointment_status?.name === PatientAppointmentStatusEnum.MISSED;

		of(this.selectedAppointment && !isRecreateCase && !isOriginalDateTime)
			.pipe(
				switchMap(res => {
					if (res) {
						return this._openRescheduleDialog();
					}

					return of(true);
				}),
				switchMap((rescheduleReason: string | boolean) => {
					this.isLoading = true;

					return this._sharedWrapperService
						.getEnumTypeComboFilter({
							enum_type: EnumTypesApiEnum.APPOINTMENT_STATUS
						})
						.pipe(
							map(element =>
								element.filter(
									data =>
										data.label === AppointmentStatusV2Enum.SCHEDULED ||
										data.label === AppointmentStatusV2Enum.RESCHEDULED
								)
							),
							map(enumRes => {
								return {
									enumRes,
									rescheduleReason
								};
							})
						);
				}),
				switchMap(res => {
					if (!isRecreateCase && isOriginalDateTime) {
						return of(true);
					}

					const filter: IAppointmentManagementFilters = {
						page_no: 1,
						page_size: 9999999,
						appointment_date_range: {
							type: "range",
							date_from: formatLocalDateTime(appointment_date!, DAYJS_DATE_FORMAT),
							date_to: formatLocalDateTime(appointment_date!, DAYJS_DATE_FORMAT)
						},
						sort_as: "desc",
						sort_on: "updated_at",
						appointment_status: res.enumRes.map(element => element.value as number) ?? [],
						hospital_uuid: hospital_uuid!,
						department_uuid: department_uuid!,
						station_uuid: station_uuid ? station_uuid : undefined,
						doctor_uuid: doctor_uuid ? doctor_uuid : undefined
					};

					return this._appointmentManagementWrapperService.getAppointmentList(filter).pipe(
						map(
							resDuplicationAppointment =>
								resDuplicationAppointment.content?.filter(
									element =>
										element.patientId === patient_id &&
										element.appointmentStartTime === startTime &&
										element.appointmentEndTime === endTime
								) ?? []
						),
						map(resDuplicationAppointment => {
							if (resDuplicationAppointment?.length) {
								this._openDialogDuplicateAppointment(
									resDuplicationAppointment.at(0)?.id!,
									hospital_name!,
									department_name!,
									station_name,
									doctor_name,
									appointmentDate,
									startTime,
									endTime
								);

								const message = this._translocoService.translate("appointment_duplicated_error_message", {}, "opd");
								this._utilityService.displayErrorSnackbarWithMessage(message);

								throw message;
							}

							return of(true);
						}),
						switchMap(() => {
							const filter: IAppointmentManagementFilters = {
								page_no: 1,
								page_size: 9999999,
								appointment_date_range: {
									type: "range",
									date_from: formatLocalDateTime(appointment_date!, DAYJS_DATE_FORMAT),
									date_to: formatLocalDateTime(appointment_date!, DAYJS_DATE_FORMAT)
								},
								sort_as: "desc",
								sort_on: "updated_at",
								hospital_uuid: hospital_uuid!,
								appointment_status: res.enumRes.map(element => element.value as number) ?? []
							};

							return this._appointmentManagementWrapperService.getAppointmentList(filter);
						}),
						map(
							resSameDateAppointment =>
								resSameDateAppointment.content?.filter(
									element => element.appointmentStartTime === startTime && element.appointmentEndTime === endTime
								) ?? []
						),
						switchMap(resSameDateAppointment => {
							if (resSameDateAppointment.length) {
								return this._openDialogSameDateAppointment(resSameDateAppointment, appointmentDate);
							}

							return of(res.rescheduleReason);
						}),
						finalize(() => {
							this.isLoading = false;
						}),
						this.pickFirstOrUntil()
					);
				}),
				catchError(err => {
					this._utilityService.displayErrorSnackbarWithMessage(err?.error?.data);
					throw err;
				})
			)
			.subscribe({
				next: rescheduleReason => {
					if (this.selectedAppointment && !isRecreateCase) {
						this._updatePatientAppointment(
							data.payload.pre_order_request,
							typeof rescheduleReason === "string" ? rescheduleReason : undefined
						);
					} else {
						this._createPatientAppointment(data.payload.pre_order_request);
					}
				}
			});
	}

	protected onSaveAll(): void {
		this._addDurationWIthFormatppointmentCreateFormTemplate.submitForm();
	}

	protected editEventEmit(selectedPatientApp: PatientAppointmentViewModel | any) {
		const patientData = this._appointmentManagementWrapperService.currentSelectedExistingPatientData;
		const mappedData = AppointmentManagementPatientAppointmentFormModel.mapFromViewModel({
			...selectedPatientApp,
			patient_id: +patientData?.patientId!,
			patient_uuid: patientData?.idUlid ?? "",
			patient_name: patientData?.patientFullName ?? "",
			citizen_id: this._appointmentManagementWrapperService.currentSelectedExistingPatientData?.citizenId
		});
		this.patientAppointmentForm.patchValue(mappedData as any);
		this.isView = selectedPatientApp.appointment_status.name === AppointmentStatusV2Enum.CANCELLED || selectedPatientApp.appointment_status.name === AppointmentStatusV2Enum.VISITED;

		const queryParams: Params = { isViewMode: this.isView };
		this._router.navigate([], {
			relativeTo: this._activatedRoute,
			queryParams,
			queryParamsHandling: "merge"
		});

		if (selectedPatientApp.id) {
			this._patchPreOrderForm(selectedPatientApp);
		} else if (selectedPatientApp["patientOrderFormValue"]) {
			this.patientOrderForm = PreOrderFormModel.getMappedFromForm(selectedPatientApp["patientOrderFormValue"]);
			this.patientOrderForm.updateValueAndValidity();
		}
		this.patientAppointmentForm.updateValueAndValidity();

		setTimeout(() => {
			this.formState$.next({ isUpdate: true });
		}, 600);
	}

	protected deleteEventEmit(selectedPatientApp: PatientAppointmentViewModel) {
		this._openCancelAppointment(selectedPatientApp);
	}

	protected onConfirmAppointment(): void {
		if (this.selectedAppointment!.appointment_confirm_status) {
			return;
		}

		this.isLoading = true;

		this._appointmentManagementWrapperService
			.confirmAppointment(this.selectedAppointment!.id)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
				})
			)
			.subscribe({
				next: res => {
					this.selectedAppointment!.appointment_confirm_status = 1;
					this.selectedAppointment!.confirmed_date_time = getCurrentLocalDateTime("DD-MM-YYYY, HH:mm");

					const message = this._translocoService.translate("appointment_updated_successfully", {}, "opd");

					this._utilityService.showSnackBarCloseLabel(message);
				},
				error: err => this._utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	protected openPrintModal(patientApp: PatientAppointmentViewModel) {
		const dialogRef = this._matDialog.open(LanguagePrintModelComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_SM,
			data: {
				fetchApi: this._printPatientAppointmentReport,
				filters: {
					id: patientApp.id
				}
			}
		});
	}

	private _updatePatientAppointment(preOrderPayload: any, rescheduleReason: string | undefined) {
		this.isLoading = true;

		this._appointmentManagementWrapperService
			.updateAppointmentOfExistingPatient(this.selectedAppointment!.id, {
				...AppointmentManagementPayload.mapFromPatientAppointmentFormModel(
					this.patientAppointmentForm.value,
					this._registrationStatusId,
					rescheduleReason
						? AppointmentStatusV2Enum.RESCHEDULED
						: this.selectedAppointment?.appointment_status.name ?? AppointmentStatusV2Enum.RESCHEDULED,
					rescheduleReason
				),
				pre_order_request: preOrderPayload
			})
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this._getAppointments(true);
					const message = this._translocoService.translate("appointment_updated_successfully", {}, "opd");
					this._utilityService.showSnackBarCloseLabel(message);
				},
				error: err => this._utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private _patchPreOrderForm(viewData: PatientAppointmentViewModel) {
		this.patientOrderForm = PreOrderFormModel.getMappedForm(viewData.pre_order_request);
		this.patientOrderForm.updateValueAndValidity();
	}

	private _openDialogDuplicateAppointment(
		appointmentId: number,
		hospitalName: string,
		departmentName: string,
		stationName: string | null | undefined,
		doctorName: string | null | undefined,
		startDate: string,
		startTime: string,
		endTime: string
	): void {
		this._matDialog
			.open(CheckDuplicateAppointmentDialogComponent, {
				autoFocus: false,
				width: MODAL_WIDTH_SM,
				data: {
					appointmentId,
					hospitalName,
					departmentName,
					stationName,
					doctorName,
					startDate,
					startTime,
					endTime
				} as ICheckDuplicateAppointmentDialogInput
			})
			.afterClosed()
      .pipe(this.pickFirstOrUntil())
			.subscribe();
	}

	private _openDialogSameDateAppointment(
		appointmentList: Array<AppointmentManagementViewModel>,
		appointmentDate: string
	): Observable<boolean> {
		return this._matDialog
			.open(CheckSameDateAppointmentDialogComponent, {
				autoFocus: false,
				width: MODAL_WIDTH,
				data: {
					appointmentDate,
					appointmentList
				} as ICheckSameDateAppointmentDialogInput
			})
			.afterClosed()
			.pipe(filter(Boolean));
	}

	private _openCancelAppointment(patientApp: PatientAppointmentViewModel) {
		this._matDialog
			.open(CancelAppointmentDialogComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH_XL,
				data: patientApp.id
			})
			.afterClosed()
			.pipe(filter(Boolean))
			.subscribe({
				next: (response: any) => {
					const message = this._translocoService.translate("appointment_cancel_successfully", {}, "opd");
					this._utilityService.showSnackBarCloseLabel(message);
					this._getAppointments(true);
				}
			});
	}

	private _getAppointmentEnum() {
		forkJoin([
			this._sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.APPOINTMENT_TYPE }),
			this._sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.LEAD_SOURCE_APT }),
			this._sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.APPOINTMENT_SOURCE }),
			this._sharedWrapperService.getEnumType({
				enum_type: EnumTypesApiEnum.PATIENT_REGISTRATION_STATUS
			})
		])
      .pipe(this.pickFirstOrUntil())
			.subscribe({
				next: ([appoinmentType, leadSource, appoinmentSource, registrationStatus]) => {
					this.appointmentTypeOptions = appoinmentType ?? [];
					this.leadSourceOptions = leadSource ?? [];
					this.appointmentSourceOptions =
						appoinmentSource.filter(x =>
							this.patientAppointmentForm.value.appointment_source
								? x.id === this.patientAppointmentForm.value.appointment_source
								: x.value === VisitTypeEnum.APPOINTMENT_MANAGEMENT
						) ?? [];
					this._registrationStatusId = registrationStatus.find(
						element => element.value === RegistrationStatusEnum.REGISTERED
					)?.id;
				}
			});
	}

	private _printPatientAppointmentReport = (filters: { id: number; language: number }) => {
		return this._appointmentManagementWrapperService.printPatientAppointment(filters);
	};

	private _openRescheduleDialog(): Observable<string> {
		return this._matDialog
			.open(RescheduleDialogComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH_LG,
				data: {}
			})
			.afterClosed()
			.pipe(filter(Boolean));
	}

	private _createPatientAppointment(preOrderPayload: any) {
		this.isLoading = true;
		this._appointmentManagementWrapperService
			.createAppointmentOfExistingPatient([
				{
					...AppointmentManagementPayload.mapFromPatientAppointmentFormModel(
						this.patientAppointmentForm.value,
						this._registrationStatusId,
						AppointmentStatusV2Enum.SCHEDULED
					),
					pre_order_request: preOrderPayload
				}
			])
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this._getAppointments(true);
					const message = this._translocoService.translate("appointment_created_successfully", {}, "opd");
					this._utilityService.showSnackBarCloseLabel(message);
					this._selectedAppointmentId = undefined;
					this.selectedAppointment = undefined;
				},
				error: err => this._utilityService.displayErrorSnackbarWithMessage(err?.error?.data)
			});
	}

	private _getAppointments(isFormReset = false): void {
		this._pageConfig.patient_uuid = this._patientIdUlid;
		this.isLoading = true;
		this.isLoadingContent = true;

		this.patientAppointmentWrapperService
			.getPatientAppointments(this._pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
					this.isLoadingContent = false;
				})
			)
			.subscribe({
				next: response => {
					isFormReset ? this.formState$.next({ isReset: true }) : "";
					this.selectedPatientAppIndex = -1;

					this.patientAppointmentsByVisitUpcomingList = [];
					this.patientAppointmentsByVisitPastList = [];
					const upcomingList = [];
					const pastList = [];

					if (!response.content.length) {
						this.selectedAppointment = undefined;
					}

					let isSelectedAppointmentIdFound = false;

					for (const data of response.content) {
						const appointmentDateTime = formatLocalDateTime(
							parseDate(`${data.appointment_date} ${data.appointment_end_time}`, "DD-MM-YYYY HH:mm")
						);
						const validDate = isAfter(getCurrentLocalDateTime(), appointmentDateTime);

						if (validDate) {
							upcomingList.push(data);
						} else {
							pastList.push(data);
						}

						if (data.id.toString() === this._selectedAppointmentId) {
							isSelectedAppointmentIdFound = true;
							this.selectedAppointment = data;

							if (!this.isView) {
								this.editEventEmit(data);
							}
						} else if (!isSelectedAppointmentIdFound) {
							this.selectedAppointment = undefined;
						}
					}

					this.patientAppointmentsByVisitUpcomingList = sortBy(upcomingList, item => item.apt_sort_key);
					this.patientAppointmentsByVisitPastList = orderBy(pastList, ["apt_sort_key"], ["desc"]);
				},
				error: err => this._utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}
}
