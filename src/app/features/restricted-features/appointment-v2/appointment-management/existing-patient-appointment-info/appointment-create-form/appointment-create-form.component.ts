import { EMPTY, forkJoin, map, Observable, of, Subject } from "rxjs";
import { sortBy, sumBy } from "lodash";

import {
	AfterViewInit,
	ChangeDetectorRef,
	Component,
	ComponentRef,
	EventEmitter,
	Input,
	OnChanges,
	OnInit,
	Output,
	QueryList,
	SimpleChanges,
	ViewChild,
	ViewChildren,
	ViewContainerRef
} from "@angular/core";
import { FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";
import { DateFilterFn, MatCalendarCellCssClasses } from "@angular/material/datepicker";
import { BaseComponent } from "@shared/components/base/base.component";
import { DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT, TIME_PAYLOAD_FORMAT } from "@shared/constants/date-time";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { NurseStationTypeEnum } from "@shared/enums/nurse-station-type.enum";
import { DutyTypeEnum } from "@shared/enums/schedule-master.enum";
import { ShortcutEnum } from "@shared/enums/shortcut.enum";
import {
	addDurationWIthFormat,
	dateClassFormatter,
	deepClone,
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
import { AppointmentManagementPatientAppointmentForm } from "@shared/models/forms/appointment-management-patient-appointment.form";
import { PatientOrderForm } from "@shared/models/forms/patient-order.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { ISchedulePlanFilters } from "@shared/models/interfaces/filters/IScheduleMasterStaffFilters";
import { PatientAppointmentPayload } from "@shared/models/payload/patient-appointment.payload";
import { ScheduleAppointmentViewModal } from "@shared/models/view/schedule-appointment.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { ScheduleMasterHttpService } from "@shared/services/local-services/http/schedule-master-http.service";
import { AppointmentManagementWrapperService } from "@shared/services/local-services/wrapper/appointment-management-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { ScheduleMasterWrapperService } from "@shared/services/local-services/wrapper/schedule-master-wrapper.service";
import { SelectComponent } from "@ui/controls/select/select.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { AptCalendarLegendsComponent } from "@shared/components/feature/apt-calendar-legends/apt-calendar-legends.component";

@Component({
	selector: "app-appointment-create-form",
	templateUrl: "./appointment-create-form.component.html",
	styleUrls: ["./appointment-create-form.component.scss"],
	providers: [ScheduleMasterWrapperService, ScheduleMasterHttpService]
})
export class AppointmentCreateFormComponent extends BaseComponent implements OnInit, AfterViewInit, OnChanges {
	@ViewChild("hospital") hospital: SelectComponent;
	@ViewChild("department") department: SelectComponent;
	@ViewChild("nurseStation") nurseStation: SelectComponent;
	@ViewChild("doctor") doctor: SelectComponent;
	@ViewChild("timeSlotSelect") private _timeSlotSelect: SelectComponent;

	@Output() submitPatientAppointment: EventEmitter<{
		payload: PatientAppointmentPayload;
		patientOrderFormValue: any;
		isDateTimeEdit: boolean;
	}> = new EventEmitter<{ payload: PatientAppointmentPayload; patientOrderFormValue: any; isDateTimeEdit: boolean }>();
	@Input() formState$: Subject<{ isReset?: boolean; isUpdate?: boolean }>;
	@Input() patientAppointmentForm: FormGroup<AppointmentManagementPatientAppointmentForm>;
	@Input() appointmentTypeEnumOptions: Array<AutoCompleteOption<any>>;
	@Input() appointmentSourceOptions: Array<AutoCompleteOption<any>>;
	@Input() leadSourceEnumOptions: Array<AutoCompleteOption<any>>;
	@Input() selectedPatientAppIndex: number;
	@Input() patientOrderForm: FormGroup<PatientOrderForm>;
	@ViewChildren('dateInput') dateInputs!: QueryList<any>;

	// public visitDetail: VisitViewModel;
	public isEnumDataLoading: boolean = false;
	public facilityResourceType: number;
	public stationType: number;
	public organizationId: string;

	public todayDate = getCurrentDateTime();
	public customPeriodType: Array<AutoCompleteOption<any>> = [
		{
			id: "day",
			value: "Days",
			data: "day"
		},
		{
			id: "week",
			value: "Weeks",
			data: "week"
		},
		{
			id: "month",
			value: "Months",
			data: "month"
		},
		{
			id: "year",
			value: "Years",
			data: "year"
		}
	];

	public customTimeCount: FormControl<number> = new FormControl();
	public customTimeType: FormControl<number> = new FormControl();
	public shortcutEnum = ShortcutEnum;
	public appointmentSourceForm: FormControl<string> = new FormControl();
	public doctorSlotForm: FormControl<number | null> = new FormControl(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	public resetPreOrder = { formReset: false };
	private curMonthSchedule: ScheduleAppointmentViewModal[] = [];
	public filterDate: DateFilterFn<Date | null>;
	public dateClass: (date: Date) => MatCalendarCellCssClasses;
	public datePickerFooter: ComponentRef<AptCalendarLegendsComponent>;

	constructor(
		public fb: FormBuilder,
		private opdWrapperService: OpdWrapperService,
		private hospitalWrapperService: HospitalWrapperService,
		private masterDataService: MasterDataService,
		private companyWrapperService: CompanyWrapperService,
		private utilityService: UtilityService,
		private _scheduleMasterWrapperService: ScheduleMasterWrapperService,
		private _appointmentManagementWrapperService: AppointmentManagementWrapperService,
		private _cdr: ChangeDetectorRef,
		private _ViewContainerRef: ViewContainerRef,
	) {
		super();
	}

	ngOnInit(): void {
		// this.visitDetail = this.opdWrapperService.getCurrentVisit();
		this.updateDefaultValues();
		this.getFacilityStationTypeEnum();
		this.getCompanyDetails();

		this.formState$.pipe(this.pickUntil()).subscribe(res => {
			res.isReset ? this.resetAppointmentCreateForm() : "";
			if (res.isUpdate) {
				// this.doctorSlotForm.setValue(
				// 	this.slotOptions.find(
				// 		_x => _x.data.start_time == this.patientAppointmentForm.controls.appointment_start_time.value
				// 	)?.id ?? null
				// );
				this.monthChanged(
					getStartOfMonth(this.patientAppointmentForm.value.appointment_date ?? undefined, "DD-MM-YYYY")
				);
				this.loadDropdownAPI();
			}
		});

		this.datePickerFooter = this._ViewContainerRef.createComponent(AptCalendarLegendsComponent)
	}

	ngAfterViewInit(): void {}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["appointmentTypeEnumOptions"]?.previousValue !== changes["appointmentTypeEnumOptions"]?.currentValue) {
			this.updateEnumDefaultValues();
		}
	}

	public updateDefaultValues() {
		const patientData = this._appointmentManagementWrapperService.currentSelectedExistingPatientData!;

		this.patientAppointmentForm.controls.patient_id.setValue(+patientData.patientId);
		this.patientAppointmentForm.controls.patient_uuid.setValue(patientData.idUlid);
		this.patientAppointmentForm.controls.patient_name.setValue(patientData.patientFullName);
		this.patientAppointmentForm.controls.parent_visit_uuid.setValue(null);
		this.patientAppointmentForm.controls.parent_visit_number.setValue(null);
		// this.patientAppointmentForm.controls.hospital_uuid.setValue(this.visitDetail.institutionId?.toString() ?? "");
		// this.patientAppointmentForm.controls.hospital_name.setValue(this.visitDetail.institutionName?.toString() ?? "");
		// this.patientAppointmentForm.controls.department_uuid.setValue(this.visitDetail.deptIdUlid?.toString() ?? "");
		// this.patientAppointmentForm.controls.department_name.setValue(this.visitDetail.deptName?.toString() ?? "");
		// this.patientAppointmentForm.controls.station_uuid.setValue(this.visitDetail.nurseStationId?.toString() ?? "");
		// this.patientAppointmentForm.controls.station_name.setValue(this.visitDetail.nurseStationValue?.toString() ?? "");
	}

	public updateEnumDefaultValues() {
		const appointmentSourceDefaultValue: any = this.appointmentSourceOptions[0] ?? {};
		this.appointmentSourceForm.setValue(appointmentSourceDefaultValue?.value);
		this.patientAppointmentForm.controls.appointment_source.setValue(appointmentSourceDefaultValue.id);

		const appointmentTypeDefaultValue: any =
			this.appointmentTypeEnumOptions.find(_x => _x.value === "Follow up")?.id ?? null;
		this.patientAppointmentForm.controls.appointment_type.setValue(appointmentTypeDefaultValue);

		const leadSourceDefaultValue: any = this.leadSourceEnumOptions.find(_x => _x.value === "NA")?.id ?? null;
		this.patientAppointmentForm.controls.lead_source.setValue(leadSourceDefaultValue);
	}

	private loadDropdownAPI() {
		this.department?.loadDataFromServer();
		this.nurseStation?.loadDataFromServer();
		this.doctor?.loadDataFromServer();
		this._timeSlotSelect?.loadDataFromServer();
	}

	private getFacilityStationTypeEnum() {
		this.isEnumDataLoading = true;
		forkJoin([
			this.masterDataService.getMasterTypes(MasterDataEnum.FACILITY_RESOURCE_TYPES),
			this.masterDataService.getMasterTypes(MasterDataEnum.NURSE_STATION_TYPES)
		])
      .pipe(this.pickFirstOrUntil())
			.subscribe({
				next: ([facilityResp, nurseResp]) => {
					this.facilityResourceType = facilityResp.items.find(
						value => value.label === FacilityResourceTypesEnum.NURSE_STATION
					)?.idInt as number;
					this.stationType = nurseResp.items.find(value => value.label === NurseStationTypeEnum.OPD)?.idInt as number;
				},
				complete: () => (this.isEnumDataLoading = false)
			});
	}

	private getCompanyDetails() {
		this.companyWrapperService.getFirstCompanyDetails().pipe(this.pickFirstOrUntil()).subscribe({
			next: data => {
				if (!data?.idUlid) {
					return;
				}
				this.organizationId = data?.idUlid;
				this.patientAppointmentForm.controls.organization_uuid.setValue(this.organizationId);
			}
		});
	}

	public hospitalListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = this.patientAppointmentForm.value.hospital_uuid
			? [this.patientAppointmentForm.value.hospital_uuid]
			: undefined;
		pageConfig.q.searches = { ...pageConfig.q.searches, title: search };
    pageConfig.q.filters = {
      status: true
    }

		return this.hospitalWrapperService.getBothHospitalsAndClinicForAutoCompleteDropdown(pageConfig);
	};

	public departmentListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = this.patientAppointmentForm.value.department_uuid
			? [this.patientAppointmentForm.value.department_uuid]
			: undefined;

		pageConfig.q.filters = { parentMsoIdUlid: this.patientAppointmentForm.controls.hospital_uuid.value };
		if (!this.patientAppointmentForm.controls.hospital_uuid.value) return EMPTY;
		return this.opdWrapperService.getDepartmentForAutoComplete(pageConfig);
	};

	public nurseStationListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = this.patientAppointmentForm.value.station_uuid
			? [this.patientAppointmentForm.value.station_uuid]
			: undefined;

		pageConfig.q.filters = {
			departmentIdUlids: [this.patientAppointmentForm.controls.department_uuid.value ?? ""],
			facilityResourceType: this.facilityResourceType,
			// stationType: this.stationType,
			status: true
		};

		pageConfig.q.orSearches = {
			hospital: this.patientAppointmentForm.controls.hospital_uuid.value,
			clinic: this.patientAppointmentForm.controls.hospital_uuid.value
		};

		if (!this.patientAppointmentForm.controls.department_uuid.value) return EMPTY;
		return this.opdWrapperService.getAllNurseStationsForAutoComplete(pageConfig);
	};

	public doctorListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = this.patientAppointmentForm.value.doctor_uuid
			? [this.patientAppointmentForm.value.doctor_uuid]
			: undefined;

		pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };
		pageConfig.q.filters = { department: this.patientAppointmentForm.controls.department_uuid.value ?? "" };

		pageConfig.q.orSearches = {
			hospital: this.patientAppointmentForm.controls.hospital_uuid.value,
			clinic: this.patientAppointmentForm.controls.hospital_uuid.value
		};

		if (!this.patientAppointmentForm.controls.department_uuid.value) return EMPTY;

		return this.opdWrapperService.getAllDoctorListForAutocomplete(this.organizationId, pageConfig).pipe();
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
				date: this.patientAppointmentForm.value.appointment_date
					? formatLocalDateTime(this.patientAppointmentForm.value.appointment_date!, DAYJS_DATE_FORMAT)
					: getCurrentDateTime("DD-MM-YYYY").toString()
			},
			department_uuid: this.patientAppointmentForm.value.department_uuid ?? undefined,
			doctor_uuid: this.patientAppointmentForm.value.doctor_uuid
				? [this.patientAppointmentForm.value.doctor_uuid!]
				: undefined,
			station_uuid: this.patientAppointmentForm.value.station_uuid
				? this.patientAppointmentForm.value.station_uuid
				: undefined
		};

		let obs$: Observable<any> = of([]);

		if (!this.patientAppointmentForm.controls.appointment_date.value) return obs$;

		if (this.patientAppointmentForm.value.doctor_uuid) {
			obs$ = this._scheduleMasterWrapperService.getScheduledAppointmentList(customFilter);
		} else if (this.patientAppointmentForm.value.station_uuid) {
			obs$ = this._scheduleMasterWrapperService.getScheduledStation(customFilter);
		}

		return obs$.pipe(
			map((res, index) => {
				let timeSlotList = [];
				const sortedResponse = res.sort(
					(a: { service_date: any; start_time: any }, b: { service_date: any; start_time: any }) => {
						if (isAfter(a.start_time, b.start_time)) return -1;
						else if (isBefore(a.start_time, b.start_time)) return 1;
						else return 0;
					}
				);

				// if (!res.length) {
				// 	timeSlotList.push(...generateTimeSlots("00:00", "24:00", "00:15", []));
				// }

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
					this.patientAppointmentForm.value.appointment_start_time &&
					this.patientAppointmentForm.value.appointment_end_time
				) {
					const timeSlotIdMatchedAppointmentTime = timeSlotList.find(
						element =>
							element.data.start_time === this.patientAppointmentForm.value.appointment_start_time &&
							element.data.end_time === this.patientAppointmentForm.value.appointment_end_time
					);

					if (timeSlotIdMatchedAppointmentTime) this.doctorSlotForm.setValue(timeSlotIdMatchedAppointmentTime.id);
				}

				const sortedTimeSlot = sortBy(timeSlotList, item => item.data.start_time);

				const updatedSlots = sortedTimeSlot.map(row => {
					const curBookedSlot = row.data.metaData.booked_patient.find(
						(item: any) => item.start_time === row.data.start_time && item.end_time === row.data.end_time
					);
					row.data.filled_count = row.data?.metaData?.allowed_patients;
					row.data.available_count = curBookedSlot?.count ?? 0;

					row.data.status = "text-primary-default";

					if(row.data.metaData?.allow_over_book && row.data.available_count > row.data.filled_count) {
						row.data.status = "text-yellow-default";
					}

					if(!row.data.metaData?.allow_over_book && row.data.filled_count > 0 && row.data.available_count === row.data.filled_count) {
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

	public hospitalSelectionChanges(data: any) {
		this.patientAppointmentForm.controls.hospital_name.setValue(data?.value);
		this.patientAppointmentForm.controls.department_uuid.reset();
		this.patientAppointmentForm.controls.department_name.reset();
		this.patientAppointmentForm.controls.station_uuid.reset();
		this.patientAppointmentForm.controls.station_name.reset();
		this.patientAppointmentForm.controls.doctor_uuid.reset();
		this.patientAppointmentForm.controls.doctor_name.reset();
		this.patientAppointmentForm.controls.appointment_date.reset();
		this.doctorSlotForm.reset();
		this.patientAppointmentForm.controls.appointment_start_time.reset();
		this.patientAppointmentForm.controls.appointment_end_time.reset();
		this.loadDropdownAPI();
	}

	public departmentSelectionChanges(data: any) {
		this.patientAppointmentForm.controls.department_name.setValue(data?.value);
		this.patientAppointmentForm.controls.station_uuid.reset();
		this.patientAppointmentForm.controls.station_name.reset();
		this.patientAppointmentForm.controls.doctor_uuid.reset();
		this.patientAppointmentForm.controls.doctor_name.reset();
		this.patientAppointmentForm.controls.appointment_date.reset();
		this.doctorSlotForm.reset();
		this.patientAppointmentForm.controls.appointment_start_time.reset();
		this.patientAppointmentForm.controls.appointment_end_time.reset();
		this.nurseStation.loadDataFromServer();
		this.doctor.loadDataFromServer();
		this._timeSlotSelect.loadDataFromServer();
	}

	public nurseStationSelectionChanges(data: any) {
		this.doctorSlotForm.reset();
		this.patientAppointmentForm.controls.appointment_start_time.reset();
		this.patientAppointmentForm.controls.appointment_end_time.reset();
		this.patientAppointmentForm.controls.appointment_date.reset();
		this.patientAppointmentForm.controls.station_name.setValue(data?.value);
		this._timeSlotSelect?.loadDataFromServer();
		this.monthChanged(getStartOfMonth(undefined, "DD-MM-YYYY"));
	}

	public setNurseStationInitialValue(data: any) {
		this.patientAppointmentForm.controls.station_name.setValue(data?.value);
		if (!this.patientAppointmentForm.controls.station_contact_number.value) {
			this.patientAppointmentForm.controls.station_contact_number.setValue(data?.data?.phoneNum as string);
		}
	}

	public doctorSelectionChanges(data: any) {
		this.doctorSlotForm.reset();
		this.patientAppointmentForm.controls.appointment_start_time.reset();
		this.patientAppointmentForm.controls.appointment_end_time.reset();
		this.patientAppointmentForm.controls.appointment_date.reset();
		this._timeSlotSelect?.loadDataFromServer();
		this.patientAppointmentForm.controls.doctor_name.setValue(data?.value);
		this.monthChanged(getStartOfMonth(undefined, "DD-MM-YYYY"));
	}

	public setDoctorInitialValue(data: any) {
		this.patientAppointmentForm.controls.doctor_name.setValue(data?.value);
	}

	public setAppointmentDateFromCustom() {
		if (this.customTimeCount.value && this.customTimeType.value) {
			const value = addDurationWIthFormat(
				new Date().toString(),
				this.customTimeCount.value,
				this.customTimeType.value as any
			);
			this.patientAppointmentForm.controls.appointment_date.setValue(value);
		}
	}

	protected onDateChanges(data?: any): void {
		this.doctorSlotForm.reset();
		this.patientAppointmentForm.controls.appointment_start_time.reset();
		this.patientAppointmentForm.controls.appointment_end_time.reset();
		this._timeSlotSelect.loadDataFromServer();
	}

	public doctorSlotChanged(value: any) {
		this.patientAppointmentForm.controls.appointment_start_time.setValue(value.data?.start_time);
		this.patientAppointmentForm.controls.appointment_end_time.setValue(value.data?.end_time);
		this.patientAppointmentForm.controls.schedule_id.setValue(value.data?.metaData?.id);
		this.patientAppointmentForm.controls.appointment_start_time.markAsDirty();
		this.patientAppointmentForm.controls.appointment_end_time.markAsDirty();
		this.patientAppointmentForm.controls.schedule_id.markAsDirty();

		if(value?.data?.metaData?.room_details?.id_ulid) {
			this.patientAppointmentForm.patchValue({
				room_number: value?.data?.metaData?.room_details?.id_ulid ?? null,
				room_name: value?.data?.metaData?.room_details?.title ?? null
			});
		}
	}

	public onAppointmentNoteClick(note: string) {
		this.patientAppointmentForm.controls.appointment_note.setValue(note);
	}

	public submitForm() {
		if (this.patientAppointmentForm.invalid || this.doctorSlotForm.invalid) {
			this.patientAppointmentForm.markAllAsTouched();
			this.doctorSlotForm.markAllAsTouched();
			this.utilityService.scrollToError();
			return;
		}
		const payload = PatientAppointmentPayload.mapFromFormModel(
			{
				...this.patientAppointmentForm.value,
				schedule_doctor_id: this.patientAppointmentForm.value.doctor_uuid
					? this.patientAppointmentForm.value.schedule_id
					: null,
				schedule_station_id: this.patientAppointmentForm.value.doctor_uuid
					? null
					: this.patientAppointmentForm.value.schedule_id
			} as any,
			0
		);

		const preOrderData: any = deepClone(this.patientOrderForm.value) ?? {};
		preOrderData.medication?.items.forEach((ele: any) => {
			ele.prescription_item.forEach((data: any) => {
				data.intake_options = data.intake_options.map((item: any) => {
					return {
						intake_option_id: item
					};
				});
			});
		});

		preOrderData.lab?.items.forEach((ele: any) => {
			ele["lab_id"] = ele.lab_item_id;
		});

		preOrderData.procedure?.items.forEach((ele: any) => {
			ele["service_id"] = ele.procedure_id;
		});

		preOrderData["lab_items"] = preOrderData.lab?.items;
		preOrderData["supply_items"] = preOrderData.supply?.items;
		preOrderData["service_items"] = preOrderData.procedure?.items;
		preOrderData["medication"] = preOrderData.medication?.items;
		preOrderData["radiology_items"] = preOrderData.radiology?.items;
		preOrderData["nutrition"] = preOrderData.nutrition?.items;

		this.deleteExcept(preOrderData, [
			"lab_items",
			"supply_items",
			"service_items",
			"medication",
			"radiology_items",
			"nutrition"
		]);
		payload.pre_order_request = preOrderData;
		this.submitPatientAppointment.emit({
			payload: payload,
			patientOrderFormValue: this.patientOrderForm.value,
			isDateTimeEdit:
				this.patientAppointmentForm.controls.appointment_date.dirty ||
				this.patientAppointmentForm.controls.appointment_start_time.dirty
		});
		// this.resetAppointmentCreateForm();
	}

	public extractData(array: any, keysToExtract: any, newKeys: any) {
		array.forEach((obj: any) => {
			const extractedValues: any = {};
			keysToExtract.forEach((key: any, index: any) => {
				extractedValues[newKeys[index]] = obj[key];
			});

			Object.keys(obj).forEach(key => {
				if (!newKeys.includes(key)) {
					delete obj[key];
				}
			});

			Object.assign(obj, extractedValues);
		});
	}

	public deleteExcept(obj: any, keysToKeep: any) {
		for (let key in obj) {
			if (!keysToKeep.includes(key)) {
				delete obj[key];
			}
		}

		for (let key in obj) {
			if (Array.isArray(obj[key]) && obj[key].length === 0) {
				delete obj[key];
			}
		}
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
			department_uuid: this.patientAppointmentForm.value.department_uuid ?? undefined,
			doctor_uuid: this.patientAppointmentForm.value.doctor_uuid
				? [this.patientAppointmentForm.value.doctor_uuid!]
				: undefined,
			station_uuid: this.patientAppointmentForm.value.station_uuid
				? this.patientAppointmentForm.value.station_uuid
				: undefined
		};

		let scheduleObs$: Observable<any>;

		if (this.patientAppointmentForm.value.doctor_uuid) {
			scheduleObs$ = this._scheduleMasterWrapperService.getScheduledAppointmentList(customFilter);
		} else if (this.patientAppointmentForm.value.station_uuid) {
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

	private resetAppointmentCreateForm() {
		this.customTimeCount.reset();
		this.doctorSlotForm.reset();
		this.patientAppointmentForm.reset();
		this.resetPreOrder = { formReset: true };
		this.patientAppointmentForm.controls.organization_uuid.setValue(this.organizationId);
		this.patientOrderForm = this.fb.group(new PatientOrderForm());

		this.updateDefaultValues();
		this.updateEnumDefaultValues();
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
}
