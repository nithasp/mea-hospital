import { Chart } from "angular-highcharts";
import { groupBy } from "lodash";
import { ChangeDetectorRef, Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DAYJS_DATE_FORMAT } from "@shared/constants/date-time";
import {
	addDurationWIthFormat,
	addDurationWithFormatLocal,
	formatDate,
	formatLocalDate,
	formatLocalDateTime,
	getCurrentLocalDateTime,
	getLocalEndOfWeek,
	getLocalStartOfWeek,
	isAfter,
	isAfterSameDay,
	isBeforeSameDay,
	parseDate,
	sortListOfDates,
	subtractDuration
} from "@shared/functions/date.functions";
import {
	AddEventIpdsForm,
	VitalSignForm,
	VitalSignFormModel,
	VitalSignIntakeIpdFormattedFormArray,
	VitalSignIpdForm,
	VitalSignIpdFormattedForm,
	VitalSignIpdFormattedFormArray,
	VitalSignIpdFormattedFormModel,
	VitalSignOutputIpdFormattedFormArray,
	VitalSignUrineIpdFormattedFormArray
} from "@shared/models/forms/vital-sign.form";
import { OtherVitalInfo, VitalFluidIntake, VitalFluidOutput } from "@shared/models/interfaces/http/IVitalSign";
import {
	EventPayload,
	OtherVitalInfoPayload,
	VitalFluidIntakePayload,
	VitalFluidOutputPayload,
	VitalSignIpdPayload,
	VitalSignPayload
} from "@shared/models/payload/vital-sign.payload";
import { IPDDoctorPatientListViewModel } from "@shared/models/view/ipd-doctor-patient-list.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { VitalSignsWrapperService } from "@shared/services/local-services/wrapper/vital-signs-wrapper.service";
import { IVitalSignFilters } from "@shared/models/interfaces/filters/IVitalSignFilters";
import { finalize } from "rxjs";
import { removeDuplicate } from "@shared/functions";
import { EventIconPath } from "@shared/enums/chart.enum";
import { ConfirmationGuard, IConfirmationGuard } from "@shared/guards/confirmation.guard";
@Component({
	selector: "app-vital-sing",
	templateUrl: "./vital-signs.component.html",
	styleUrls: ["./vital-signs.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "ipd" }]
})
export class VitalSignsComponent extends BaseComponent implements OnInit, IConfirmationGuard {
	public chart: Chart;
	public vitalSignFormGroup: FormGroup<VitalSignForm>;
	public vitalSignFormattedFormArray: FormGroup<VitalSignIpdFormattedFormArray>;
	public vitalSignUrineFormattedFormArray: FormGroup<VitalSignUrineIpdFormattedFormArray>;
	public vitalSignOutputFormattedFormArray: FormGroup<VitalSignOutputIpdFormattedFormArray>;
	public vitalSignIntakeFormattedFormArray: FormGroup<VitalSignIntakeIpdFormattedFormArray>;
	public isLoading: boolean = false;
	public startDate: string;
	public endDate: string;
	public currentDate: any = new Date();
	public vitalConfig: IVitalSignFilters = {
		date: {
			type: "range",
			date: "",
			date_from: "",
			date_to: ""
		},
		admission_id: 0
	};
	public admissionId: number;
	public isSaved: boolean = false;
	public chartOptions: Highcharts.Options;
	public operationDates: string[] = [];
	public availableDates: string[] = [];

	constructor(
		private fb: FormBuilder,
		private formService: FormService,
		private vitalSignsWrapperService: VitalSignsWrapperService,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private activatedRoute: ActivatedRoute,
		private ipdRequestStateService: IPDRequestStateService,
		private router: Router,
		private _cdr: ChangeDetectorRef,
		private _confirmationGuard: ConfirmationGuard
	) {
		super();

		this._confirmationGuard.component = this;
	}
	icon: string;
	title: string;
	description: string;
	saveButtonIcon: string;
	public currentAppointmentData: IPDDoctorPatientListViewModel | null;
	public currentAppointmentDate?: string;

	ngOnInit(): void {
		this.renderChart();
		this.currentAppointmentData = this.ipdRequestStateService.currentIPDAdmission;
		this.currentAppointmentDate = this.currentAppointmentData?.start_date;
		this.formInit();
		this.setWeekDate();
		// Set Current Week Date

		//Set Admission ID
		this.activatedRoute.params.pipe(this.pickUntil()).subscribe(res => {
			this.admissionId = Number(res["admissionId"]);
			this.vitalConfig.admission_id = this.admissionId; //Sample-ID-215
		});
		this.setFormControlDates();
		if (this.vitalConfig.date) {
			this.vitalConfig.date = {
				type: "range",
				date_from: this.currentAppointmentData?.start_date,
				date_to:
					formatLocalDate(this.endDate, DAYJS_DATE_FORMAT) ??
					formatLocalDate(getCurrentLocalDateTime(), DAYJS_DATE_FORMAT)
			};
		}
		this._getVitalSignsData();

		// this.vitalSignsWrapperService.vitalSignActions$.pipe(this.pickUntil()).subscribe(res => {
		// 	if (res?.start_date || res?.end_date) {
		// 		if (this.vitalConfig.date) {
		// 			this.vitalConfig.date.date_from = res?.start_date;
		// 			this.vitalConfig.date.date_to = res?.end_date;
		// 		}
		// this._getVitalSignsData();
		// }
		// });
		this.ipdRequestStateService._ipdConfig$.pipe(this.pickUntil()).subscribe(res => {
			if (res?.isSaveAllTriggered) {
				this.onSaveAll();
			}
		});
	}

	public hasChanges() {
		this.formattedFormToVitalSignFormGroup(true);

		const FormServInit = {
			// vital_sign_ipd_requests: this.vitalSignFormattedFormArray.getRawValue(),
			vital_sign_form: this.vitalSignFormGroup?.getRawValue(),
			other_vital_info: this.vitalSignUrineFormattedFormArray?.getRawValue(),
			vital_fluid_intake: this.vitalSignIntakeFormattedFormArray?.getRawValue(),
			vital_fluid_output: this.vitalSignOutputFormattedFormArray?.getRawValue()
		};

		return this.formService.justCompareValues(FormServInit);
	}

	public saveChanges() {
		this.onSaveAll();
	}

	get formValues() {
		return this.vitalSignFormattedFormArray.getRawValue();
	}

	private setWeekDate() {
		this.startDate = getLocalStartOfWeek(this.currentDate);
		this.endDate = getLocalEndOfWeek(this.currentDate);
	}

	private formInit() {
		this.vitalSignFormGroup = this.fb.group<VitalSignForm>(new VitalSignForm());
		this.vitalSignFormattedFormArray = this.fb.group<VitalSignIpdFormattedFormArray>(
			new VitalSignIpdFormattedFormArray()
		);
		this.vitalSignOutputFormattedFormArray = this.fb.group<VitalSignOutputIpdFormattedFormArray>(
			new VitalSignOutputIpdFormattedFormArray()
		);
	}

	public getNextWeek() {
		const isFutureDate = isAfter(this.endDate, getCurrentLocalDateTime() ?? "");
		if (isFutureDate) {
			this.currentDate = addDurationWIthFormat(formatDate(this.currentDate), 7, "day");
			this.setWeekDate();
			let dateChanged = {
				start_date: formatLocalDateTime(this.startDate, DAYJS_DATE_FORMAT),
				end_date: formatLocalDateTime(this.endDate, DAYJS_DATE_FORMAT)
			};
			this.vitalSignsWrapperService.setVitalSignAction(dateChanged);
			this.formattedFormToVitalSignFormGroup();
		}
	}

	public getPerviousWeek() {
		const isBeforeAppointment = isAfter(
			formatDate(this.startDate),
			parseDate(this.currentAppointmentDate ?? "", "DD-MM-YYYY", "YYYY-MM-DD")
		);
		if (!isBeforeAppointment) {
			this.currentDate = subtractDuration(formatDate(this.currentDate), 7, "day").format();
			this.setWeekDate();
			let prevDateChanged = {
				start_date: formatLocalDateTime(this.startDate, DAYJS_DATE_FORMAT),
				end_date: formatLocalDateTime(this.endDate, DAYJS_DATE_FORMAT)
			};
			this.vitalSignsWrapperService.setVitalSignAction(prevDateChanged);
			this.formattedFormToVitalSignFormGroup();
		}
	}

	private setFormControlDates() {
		let time = "02:00";
		for (let i = 0; i <= 6; i++) {
			const newFormattedIpdSignForm = this.fb.group<VitalSignIpdFormattedForm>(new VitalSignIpdFormattedForm());
			let date = "";

			if (i == 0) {
				date = this.startDate;
			} else if (i == 6) {
				date = this.endDate;
			} else {
				date = addDurationWithFormatLocal(this.startDate.split("T")[0], i, "day");
			}
			for (let i = 0; i <= 5; i++) {
				time = time.split(":")[0];
				const newIpdSignForm = this.fb.group<VitalSignIpdForm>(new VitalSignIpdForm());
				const newEventIpdForm = this.fb.group<AddEventIpdsForm>(new AddEventIpdsForm());
				if (i == 0) {
					time = "02:00";
				} else {
					time = `${Number(time) + 4}:00`;
					if (time === "6:00") {
						time = "06:00";
					}
				}
				const isBeforeAppointment = isBeforeSameDay(formatDate(date, "DD-MM-YYYY"), this.currentAppointmentDate ?? "");
				const isFutureDate = isAfterSameDay(formatDate(date, "DD-MM-YYYY"), getCurrentLocalDateTime('DD-MM-YYYY'));
				const isDisabledDate = isBeforeAppointment || isFutureDate;

				newIpdSignForm.patchValue({
					time: time,
					date: date,
					isDisabledData: isDisabledDate
				});
				newEventIpdForm.patchValue({
					time: time,
					date: date,
					isDisabledData: isDisabledDate
				});
				newFormattedIpdSignForm.controls.vital_sign_ipd_requests.push(newIpdSignForm);
				newFormattedIpdSignForm.controls.event.push(newEventIpdForm);
			}

			newFormattedIpdSignForm.controls.date.setValue(date);
			this.vitalSignFormattedFormArray.controls.item.push(newFormattedIpdSignForm);
		}

		const FormServInit = {
			...(this.formService.getInitialFormValue() ? this.formService.getInitialFormValue() : {}),
			vital_sign_form: this.vitalSignFormGroup.getRawValue()
		};

		this.formService.setInitialFormValue(FormServInit);
	}

	private formattedFormToVitalSignFormGroup(fromSaveAll: boolean = false) {
		const ipdVitalSignFormattedFromValue = this.vitalSignFormattedFormArray.getRawValue();
		ipdVitalSignFormattedFromValue.item.forEach(_x => {
			_x.event.map(item => {
				const eventIndex = this.vitalSignFormGroup.controls.event.getRawValue().findIndex(event => {
					let itemData;
					if (item.date) {
						if (item.date?.split("T").length > 1) {
							itemData = parseDate(item.date?.split("T")[0], "YYYY-MM-DD", "DD-MM-YYYY");
						} else {
							itemData = item.date;
						}
					} else {
						itemData = item.date;
					}

					let eventDate;
					if (event.date) {
						if (event.date.split("T").length > 1) {
							eventDate = parseDate(event.date.split("T")[0], "YYYY-MM-DD", "DD-MM-YYYY");
						} else {
							eventDate = event.date;
						}
					} else {
						eventDate = event.date;
					}
					return itemData === eventDate && event.time === item.time;
				});
				if (typeof eventIndex !== "undefined" && eventIndex >= 0) {
					this.vitalSignFormGroup.controls.event.at(eventIndex).patchValue(item);
				} else {
					const newEventIpdForm = this.fb.group<AddEventIpdsForm>(new AddEventIpdsForm());
					newEventIpdForm.patchValue(item);
					this.vitalSignFormGroup.controls.event.push(newEventIpdForm);
				}
			});
			_x.vital_sign_ipd_requests.sort((a, b) => {
				// Parse dates
				let dateA: string = "";
				if (a.date) {
					dateA = parseDate(a.date.split("T")[0], "YYYY-MM-DD", "DD-MM-YYYY");
				}
				let dateB: string = "";
				if (b.date) {
					dateB = parseDate(b.date.split("T")[0], "YYYY-MM-DD", "DD-MM-YYYY");
				}

				// Compare dates
				if (dateA !== dateB) {
					return dateA.localeCompare(dateB);
				}

				// If dates are equal, compare times
				const timeA = a.time ?? "";
				const timeB = b.time ?? "";
				return timeA.localeCompare(timeB);
			});
			_x.vital_sign_ipd_requests.forEach(item => {
				if (item.date && item.time) {
					const ipdVitalSignIndex = this.vitalSignFormGroup.controls.vital_sign_ipd_requests
						.getRawValue()
						.findIndex(vitalSign => {
							let itemData;
							if (item.date) {
								if (item.date?.split("T").length > 1) {
									itemData = parseDate(item.date?.split("T")[0], "YYYY-MM-DD", "DD-MM-YYYY");
								} else {
									itemData = item.date;
								}
							} else {
								itemData = item.date;
							}

							let vitalSignDate;
							if (vitalSign.date) {
								if (vitalSign.date.split("T").length > 1) {
									vitalSignDate = parseDate(vitalSign.date.split("T")[0], "YYYY-MM-DD", "DD-MM-YYYY");
								} else {
									vitalSignDate = vitalSign.date;
								}
							} else {
								vitalSignDate = vitalSign.date;
							}
							return itemData === vitalSignDate && vitalSign.time === item.time;
						});
					if (typeof ipdVitalSignIndex !== "undefined" && ipdVitalSignIndex >= 0) {
						this.vitalSignFormGroup.controls.vital_sign_ipd_requests.at(ipdVitalSignIndex).patchValue(item);
					} else {
						const newIpdSignForm = this.fb.group<VitalSignIpdForm>(new VitalSignIpdForm());
						newIpdSignForm.patchValue(item);
						this.vitalSignFormGroup.controls.vital_sign_ipd_requests.push(newIpdSignForm);
					}
				}
			});
		});
		this.availableDates = this.vitalSignFormattedFormArray.getRawValue().item.map(vitalSing => vitalSing.date ?? "");
		this.availableDates = removeDuplicate(this.availableDates).map(_x => {
			let itemData: string;
			if (_x) {
				if (_x?.split("T").length > 1) {
					itemData = parseDate(_x?.split("T")[0], "YYYY-MM-DD", "DD-MM-YYYY");
				} else {
					itemData = _x;
				}
			} else {
				itemData = _x;
			}
			return itemData;
		});
		this.operationDates = sortListOfDates(this.operationDates);
		this.availableDates = sortListOfDates(this.availableDates);

		if (!fromSaveAll) {
			this.vitalSignFormattedFormArray = this.fb.group<VitalSignIpdFormattedFormArray>(
				new VitalSignIpdFormattedFormArray()
			);
			this.getVitalSignFormToFormattedForm();

			// const FormServInit = {
			// 	...(this.formService.getInitialFormValue() ? this.formService.getInitialFormValue() : {}),
			// 	vital_sign_form: this.vitalSignFormGroup.getRawValue()
			// };

			// this.formService.setInitialFormValue(FormServInit);
		}
	}

	private getVitalSignFormToFormattedForm() {
		const ipdVitalSignFormValue = this.vitalSignFormGroup.controls.vital_sign_ipd_requests.getRawValue();
		const eventFormValue = this.vitalSignFormGroup.controls.event.getRawValue();
		const formattedArray: any = [];
		const currentWeeksDates: string[] = [];
		currentWeeksDates.push(this.startDate);
		for (let i = 1; i <= 5; i++) {
			const date = addDurationWithFormatLocal(this.startDate.split("T")[0], i, "day");
			currentWeeksDates.push(date);
		}
		currentWeeksDates.push(this.endDate);
		let countOfNewDate: number = 0;
		let groupIPDRequestsByDate = groupBy(ipdVitalSignFormValue, formValue => formValue.date);
		let groupEventByDate = groupBy(eventFormValue, formValue => formValue.date);

		for (const date in groupIPDRequestsByDate) {
			const groupedData = {
				date: date,
				vital_sign_ipd_requests: groupIPDRequestsByDate[date],
				event: groupEventByDate[date]
			};
			if (groupIPDRequestsByDate[date].length > 0) {
				formattedArray.push(groupedData);
			}
			let itemData: any;
			if (date) {
				if (date?.split("T").length > 1) {
					itemData = parseDate(date?.split("T")[0], "YYYY-MM-DD", "DD-MM-YYYY");
				} else {
					itemData = date;
				}
			} else {
				itemData = date;
			}
			const noData = currentWeeksDates.map(weekDates => {
				let weekDate: any;
				if (weekDates) {
					if (weekDates?.split("T").length > 1) {
						weekDate = parseDate(weekDates?.split("T")[0], "YYYY-MM-DD", "DD-MM-YYYY");
					} else {
						weekDate = weekDates;
					}
				} else {
					weekDate = weekDates;
				}
				return weekDate == itemData;
			});
			if (!noData) {
				countOfNewDate++;
				formattedArray.push(this.setSpecifDateForFormattedForm(date));
			}
		}
		if (countOfNewDate === 7) {
			this.vitalSignFormattedFormArray = this.fb.group<VitalSignIpdFormattedFormArray>(
				new VitalSignIpdFormattedFormArray()
			);
			this.setFormControlDates();
		} else {
			this.setFormattedFormValues(formattedArray);
		}
	}

	private setSpecifDateForFormattedForm(date: string) {
		const newFormattedIpdSignForm = this.fb.group<VitalSignIpdFormattedForm>(new VitalSignIpdFormattedForm());
		let time = "02:00";
		for (let i = 0; i <= 5; i++) {
			time = time.split(":")[0];
			const newIpdSignForm = this.fb.group<VitalSignIpdForm>(new VitalSignIpdForm());
			const newEventIpdForm = this.fb.group<AddEventIpdsForm>(new AddEventIpdsForm());
			if (i == 0) {
				time = "02:00";
			} else {
				time = `${Number(time) + 4}:00`;
				if (time === "6:00") {
					time = "06:00";
				}
			}
			const isBeforeAppointment = isBeforeSameDay(formatDate(date, "DD-MM-YYYY"), this.currentAppointmentDate ?? "");
			const isFutureDate = isAfterSameDay(formatDate(date, "DD-MM-YYYY"), formatDate(getCurrentLocalDateTime("DD-MM-YYYY") ?? ""));
			const isDisabledDate = isBeforeAppointment || isFutureDate;
			newIpdSignForm.patchValue({
				time: time,
				date: date,
				isDisabledData: isDisabledDate
			});
			newEventIpdForm.patchValue({
				time: time,
				date: date,
				isDisabledData: isDisabledDate
			});
			newFormattedIpdSignForm.controls.date.setValue(date);
			newFormattedIpdSignForm.controls.vital_sign_ipd_requests.push(newIpdSignForm);
			newFormattedIpdSignForm.controls.event.push(newEventIpdForm);
		}
		return newFormattedIpdSignForm.getRawValue();
	}

	private setFormattedFormValues(data: VitalSignIpdFormattedFormModel[]) {
		const processDateData = (date: string) => {
			const startDateData: any = data.find(_x => {
				let itemData;
				if (_x.date) {
					if (_x.date?.split("T").length > 1) {
						itemData = parseDate(_x.date?.split("T")[0], "YYYY-MM-DD", "DD-MM-YYYY");
					} else {
						itemData = _x.date;
					}
				} else {
					itemData = _x.date;
				}
				let compareData;
				if (date) {
					if (date?.split("T").length > 1) {
						compareData = parseDate(date?.split("T")[0], "YYYY-MM-DD", "DD-MM-YYYY");
					} else {
						compareData = date;
					}
				} else {
					compareData = date;
				}
				return itemData === compareData;
			});
			const newFormattedIpdSignForm = this.fb.group<VitalSignIpdFormattedForm>(new VitalSignIpdFormattedForm());

			if (!startDateData) {
				newFormattedIpdSignForm.controls.date.setValue(date);
				this.setSpecifDateForFormattedForm(date).event.forEach((eventData: any) => {
					const newEventIpdForm = this.fb.group<AddEventIpdsForm>(new AddEventIpdsForm());
					newEventIpdForm.patchValue(eventData);
					newFormattedIpdSignForm.controls.event.push(newEventIpdForm);
				});
				this.setSpecifDateForFormattedForm(date).vital_sign_ipd_requests.forEach((ipdVitalSign: any) => {
					const newIpdSignForm = this.fb.group<VitalSignIpdForm>(new VitalSignIpdForm());
					newIpdSignForm.patchValue(ipdVitalSign);
					newFormattedIpdSignForm.controls.vital_sign_ipd_requests.push(newIpdSignForm);
				});
			} else {
				newFormattedIpdSignForm.controls.date.setValue(startDateData.date as string);

				if (startDateData.event) {
					startDateData.event.forEach((eventData: any) => {
						const newEventIpdForm = this.fb.group<AddEventIpdsForm>(new AddEventIpdsForm());
						newEventIpdForm.patchValue(eventData);
						newFormattedIpdSignForm.controls.event.push(newEventIpdForm);
					});
				}

				if (startDateData.vital_sign_ipd_requests) {
					startDateData.vital_sign_ipd_requests.forEach((ipdVitalSign: any) => {
						const newIpdSignForm = this.fb.group<VitalSignIpdForm>(new VitalSignIpdForm());
						newIpdSignForm.patchValue(ipdVitalSign);
						newFormattedIpdSignForm.controls.vital_sign_ipd_requests.push(newIpdSignForm);
					});
				}
			}
			this.vitalSignFormattedFormArray.controls.item.push(newFormattedIpdSignForm);
		};

		processDateData(this.startDate);

		for (let i = 1; i <= 5; i++) {
			const date = addDurationWithFormatLocal(this.startDate.split("T")[0], i, "day");
			processDateData(date);
		}

		processDateData(this.endDate);
	}

	private _getVitalSignsData() {
		this.isLoading = true;
		this.vitalSignsWrapperService
			.getVitalSign(this.vitalConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
					this._cdr.markForCheck();
				})
			)
			.subscribe({
				next: response => {
					const mappedData = VitalSignFormModel.mapFromViewModel(response);

					this.vitalSignUrineFormattedFormArray = new FormGroup(
						VitalSignUrineIpdFormattedFormArray.mapFromViewModal(response, this.currentAppointmentDate!)
					);

					this.vitalSignIntakeFormattedFormArray = new FormGroup(
						VitalSignIntakeIpdFormattedFormArray.mapFromViewModal(response, this.currentAppointmentDate!)
					);

					this.vitalSignOutputFormattedFormArray = new FormGroup(
						VitalSignOutputIpdFormattedFormArray.mapFromViewModal(response, this.currentAppointmentDate!)
					);

					mappedData.vital_sign_ipd_requests.forEach(item => {
						const newIpdSignForm = this.fb.group<VitalSignIpdForm>(new VitalSignIpdForm());
						newIpdSignForm.patchValue(item);
						this.vitalSignFormGroup.controls.vital_sign_ipd_requests.push(newIpdSignForm);
					});
					mappedData.event.forEach(event => {
						const newEventIpdForm = this.fb.group<AddEventIpdsForm>(new AddEventIpdsForm());
						newEventIpdForm.patchValue(event);
						if (event.event_id_name === "Operation") {
							this.operationDates.push(event.date);
						}
						this.vitalSignFormGroup.controls.event.push(newEventIpdForm);
					});
					this.operationDates = removeDuplicate(this.operationDates);
					this.availableDates = mappedData.event.map(eventData => eventData.date);
					this.availableDates = this.vitalSignFormattedFormArray
						.getRawValue()
						.item.map(vitalSing => vitalSing.date ?? "");
					this.availableDates = removeDuplicate(this.availableDates).map(_x => {
						let itemData: string;
						if (_x) {
							if (_x?.split("T").length > 1) {
								itemData = parseDate(_x?.split("T")[0], "YYYY-MM-DD", "DD-MM-YYYY");
							} else {
								itemData = _x;
							}
						} else {
							itemData = _x;
						}
						return itemData;
					});
					this.operationDates = sortListOfDates(this.operationDates);
					this.availableDates = sortListOfDates(this.availableDates);
					if (response.add_event_ipds.length !== 0 && response.vital_sign_ipds.length !== 0) {
						this.setVitalSignFromToFormattedFormArray();
					}
					let valid = this.areAllArraysEmpty(response);
					if (!valid) {
						// let PatchFormat = this.patchConversion(response);
						// this.vitalSignFormattedFormArray.patchValue({
						//   item: [PatchFormat[0]] as any
						// })
						// this.vitalSignFormattedFormArray.updateValueAndValidity();
					}

					this.formattedFormToVitalSignFormGroup(true);

					const FormServInit = {
						// ...(this.formService.getInitialFormValue() ? this.formService.getInitialFormValue() : {}),
						// vital_sign_ipd_requests: this.vitalSignFormattedFormArray.getRawValue(),
						vital_sign_form: this.vitalSignFormGroup.getRawValue(),
						other_vital_info: this.vitalSignUrineFormattedFormArray.getRawValue(),
						vital_fluid_intake: this.vitalSignIntakeFormattedFormArray.getRawValue(),
						vital_fluid_output: this.vitalSignOutputFormattedFormArray.getRawValue()
					};

					this.formService.setInitialFormValue(FormServInit);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private setVitalSignFromToFormattedFormArray() {
		const vitalSignFormValue = this.vitalSignFormGroup.getRawValue();
		const groupVitalSing = groupBy(vitalSignFormValue.vital_sign_ipd_requests, formValue => formValue.date);
		const groupEvent = groupBy(vitalSignFormValue.event, formValue => formValue.date);
		const formattedArray: any = [];
		for (const date in groupVitalSing) {
			const groupedData = {
				date: date,
				vital_sign_ipd_requests: groupVitalSing[date],
				event: groupEvent[date]
			};
			formattedArray.push(groupedData);
		}
		formattedArray.forEach((_x: any) => {
			const formattedData = this.vitalSignFormattedFormArray.controls.item.getRawValue();
			_x.event?.map((item: any) => {
				if (formattedData.length > 0) {
					const eventData = formattedData.find(
						formData => formatDate(formData.date?.split("T")[0] ?? "", "DD-MM-YYYY") === _x.date
					);
					const dateIndex = formattedData.findIndex(
						formData => parseDate(formData.date?.split("T")[0] ?? "", "YYYY-MM-DD", "DD-MM-YYYY") === _x.date
					);
					const eventIndex = eventData?.event.findIndex(
						event =>
							parseDate(event.date?.split("T")[0] ?? "", "YYYY-MM-DD", "DD-MM-YYYY") === item.date?.split("T")[0] &&
							event.time === item.time
					);
					if (typeof eventIndex !== "undefined" && eventIndex >= 0) {
						this.vitalSignFormattedFormArray.controls.item.at(dateIndex).controls.event.at(eventIndex).patchValue(item);
					}
				}

				_x.vital_sign_ipd_requests.map((item: any) => {
					if (formattedData.length > 0) {
						const vitalSignData = formattedData.find(
							formData => parseDate(formData.date?.split("T")[0] ?? "", "YYYY-MM-DD", "DD-MM-YYYY") === _x.date
						);
						const dateIndex = formattedData.findIndex(
							formData => parseDate(formData.date?.split("T")[0] ?? "", "YYYY-MM-DD", "DD-MM-YYYY") === _x.date
						);
						const vitalSignIndex = vitalSignData?.vital_sign_ipd_requests.findIndex(
							vitalSign =>
								parseDate(vitalSign.date?.split("T")[0] ?? "", "YYYY-MM-DD", "DD-MM-YYYY") ===
									item.date?.split("T")[0] && vitalSign.time === item.time
						);
						if (typeof vitalSignIndex !== "undefined" && vitalSignIndex >= 0) {
							this.vitalSignFormattedFormArray.controls.item
								.at(dateIndex)
								.controls.vital_sign_ipd_requests.at(vitalSignIndex)
								.patchValue(item);
						}
					}
				});
			});
		});
	}

	public onSaveAll(showSnackBar: boolean = true) {
		// this.isSaved = false;

		let newVitalSignFormattedFormArray = this.vitalSignFormattedFormArray.getRawValue();
		let payload: any = this.processVitalSignData(newVitalSignFormattedFormArray.item);
		// payload.vital_sign_ipd_requests = vitalPayload.vital_sign_ipd_requests;
		// payload.event = vitalPayload.event;
		// })
		this.vitalSignFormattedFormArray.updateValueAndValidity();
		this.formattedFormToVitalSignFormGroup(true);
		const vitalPayload = VitalSignPayload.mapFromFormModel(this.vitalSignFormGroup.getRawValue() as VitalSignFormModel);

		this.vitalSignsWrapperService
			.saveVitalSigns(this.admissionId, {
				...vitalPayload,
				other_vital_info: (this.vitalSignUrineFormattedFormArray.value.item ?? [])
					.map((element, index) => {
						if (!element.vital_sign_ipd_requests?.length) {
							return undefined;
						}

						return OtherVitalInfoPayload.mapFromFormModel(
							element.vital_sign_ipd_requests!,
							element.date!,
							this.vitalSignUrineFormattedFormArray.value.customFieldName
						);
					})
					.filter(element => element),
				vital_fluid_intake: (this.vitalSignIntakeFormattedFormArray.value.item ?? [])
					.map((element, index) => {
						if (!element.vital_sign_ipd_requests?.length) {
							return undefined;
						}

						return VitalFluidIntakePayload.mapFromFormModel(
							element.vital_sign_ipd_requests!,
							element.date!,
							this.vitalSignIntakeFormattedFormArray.value.customFieldName1,
							this.vitalSignIntakeFormattedFormArray.value.customFieldName2
						);
					})
					.filter(element => element),
				vital_fluid_output: (this.vitalSignOutputFormattedFormArray.value.item ?? [])
					.map((element, index) => {
						if (!element.vital_sign_ipd_requests?.length) {
							return undefined;
						}

						return VitalFluidOutputPayload.mapFromFormModel(
							element.vital_sign_ipd_requests!,
							element.date!,
							this.vitalSignOutputFormattedFormArray.value.customFieldName1,
							this.vitalSignOutputFormattedFormArray.value.customFieldName2
						);
					})
					.filter(element => element)
			})
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (showSnackBar) {
						this.utilityService.showSnackBarCloseLabel(response.toString());
					}
					this.vitalSignFormGroup = this.fb.group<VitalSignForm>(new VitalSignForm());
					this._getVitalSignsData();
					// this.isSaved = true;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	processVitalSignData(vitalSignData: any) {
		let vital_sign_ipd_requests: VitalSignIpdPayload[] = [];
		let event: EventPayload[] = [];
		let other_vital_info: OtherVitalInfo[] = [];
		let vital_fluid_output: VitalFluidOutput[] = [];
		let vital_fluid_intake: VitalFluidIntake[] = [];

		vitalSignData.forEach((item: any) => {
			if (item.vital_sign_ipd_requests) {
				item.vital_sign_ipd_requests = item.vital_sign_ipd_requests.map((item: any) => ({
					...item,
					date: item.date ? formatLocalDateTime(item.date, DAYJS_DATE_FORMAT) : null
				}));
				vital_sign_ipd_requests = vital_sign_ipd_requests.concat(item.vital_sign_ipd_requests);
			}

			if (item.event) {
				item.event = item.event.map((item: any) => ({
					...item,
					date: item.date ? formatLocalDateTime(item.date, DAYJS_DATE_FORMAT) : null
				}));
				event = event.concat(item.event);
			}
			delete item.date;
		});

		return { vital_sign_ipd_requests, event, other_vital_info, vital_fluid_intake, vital_fluid_output };
	}

	patchConversion(data: any) {
		const result: any = {};
		data.vital_sign_ipd_requests.forEach((vs: any) => {
			const date = vs.date;
			if (!result[date]) {
				result[date] = {
					date: date,
					vital_sign_ipd_requests: [],
					event: []
				};
			}
			const vsCopy = { ...vs };
			//delete vsCopy.date;
			result[date].vital_sign_ipd_requests.push(vsCopy);
		});

		data.event.forEach((ev: any) => {
			const date = ev.date;
			if (!result[date]) {
				result[date] = {
					date: date,
					vital_sign_ipd_requests: [],
					event: []
				};
			}
			const evCopy = { ...ev };
			//delete evCopy.date;
			result[date].event.push(evCopy);
		});

		return Object.values(result).map((item: any) => ({
			//date: item.date,
			event: item.event,
			vital_sign_ipd_requests: item.vital_sign_ipd_requests
		}));
	}

	areAllArraysEmpty(object: any) {
		return Object.values(object).every(array => Array.isArray(array) && array.length === 0);
	}

	private renderChart(): void {
		const self = this;
		this.chartOptions = {
			chart: {
				type: "line",
				alignTicks: false,
			},
			title: {
				text: ""
			},
			credits: {
				enabled: false
			},
			legend: {
				enabled: false
			},
			xAxis: {
				labels: {
					style: {
						display: "none"
					}
				},
				crosshair: {
					dashStyle: "ShortDot",
					color: "#000000"
				},
				tickWidth: 0,
				plotLines: [
					{
						// Add plotLines configuration
						color: "#3FC9FF", // Color of the line
						width: 1, // Width of the line
						value: 0, // X-value where you want the line (e.g., 2.5 for between 'Wed' and 'Thu')
						zIndex: 4 // Z-index to make sure it's above the grid lines
					},
					{
						color: "#3FC9FF",
						width: 1,
						value: 0.8671,
						zIndex: 4
					},
					{
						color: "#3FC9FF",
						width: 0.5,
						value: 1.7142,
						zIndex: 4
					},
					{
						color: "#3FC9FF",
						value: 2.5713,
						zIndex: 4
					},
					{
						color: "#3FC9FF",
						width: 1,
						value: 3.4284,
						zIndex: 4
					},
					{
						color: "#3FC9FF",
						width: 1,
						value: 4.2855,
						zIndex: 4
					},
					{
						color: "#3FC9FF",
						width: 1,
						value: 5.1426,
						zIndex: 4
					},
					{
						color: "#3FC9FF",
						width: 1,
						value: 6,
						zIndex: 4
					}
				]
			},
			yAxis: [
				{
					title: {
						text: ""//Temp
					},
					labels: {
						style: {
							fontSize: "0.7em"
						},
						formatter: function () {
							let celsius: any = this.value;
							let fahrenheit = (celsius * 9) / 5 + 32;
							return celsius + "°C / " + fahrenheit + "F";
						},
					},
					lineWidth: 1,
					lineColor: "#3FC9FF",
					crosshair: {
						dashStyle: "ShortDot",
						color: "#000000"
					},
          tickInterval: 1,
					min: 35,
					max: 41,
				},
				{
					title: {
						text: ""// Pulse
					},
					labels: {
						style: {
							fontSize: "0.7em"
						},
					},
					gridLineWidth: 0,
					tickInterval: 10,
					min: 40,
          max: 160,
					lineWidth: 1,
					lineColor: "#F57D71",
					crosshair: {
						dashStyle: "ShortDot",
						color: "#000000"
					},
					margin: 10
				}
			],
			plotOptions: {
				series: {
					marker: {
						enabled: false
					},
					lineWidth: 2,
					point: {
						events: {
							click: (event) => {console.log({event});}
						}
					}
				},
				scatter: {
					marker: {
						enabled: true,
						symbol: "circle",
						radius: 4
					},
					lineWidth: 0
				}
			},
			tooltip: {
				// enabled: true, // Disable tooltip,
				borderWidth: 0,
				useHTML: true,
				className: "!w-[12rem] rounded",
				headerFormat: "",
				animation: false,
				shared: false,
				pointFormatter: function() {
					const userOptions: any = this.series.userOptions;

					return self.tooltipGenerator(userOptions, this.index);
				},
			},
			series: [
				{
					type: "line",
					yAxis: 0,
					id: "temperatureStatic",
					data: [97.7, 98.6, 95, null, 100.4, 98.6, 105],
					color: "#3FC9FF",
					lineWidth: 0,
					enableMouseTracking: false
				},
				{
					type: "line",
					yAxis: 1,
					id: "pulseStatic",
					data: [60, 70, 110, null, 80, 130, null],
					color: "#F57D71",
					lineWidth: 0,
					enableMouseTracking: false
				}
			],
			responsive: {
				rules: [
					{
						condition: {
							maxWidth: 500
						},
						chartOptions: {
							yAxis: [
								{
									tickAmount: 2,
									title: {
										x: 15,
										reserveSpace: false
									}
								},
								{
									tickAmount: 2,
									title: {
										x: 20,
										reserveSpace: false
									}
								},
								{
									tickAmount: 2,
									title: {
										x: -20,
										reserveSpace: false
									}
								},
								{
									tickAmount: 2,
									title: {
										x: -20,
										reserveSpace: false
									}
								}
							]
						}
					}
				]
			}
		};

		this.chart = new Chart(this.chartOptions);
	}

	public tooltipGenerator(userOptions: any, index: number): string {
		if(userOptions.chart_id === "event") {
			const [x, y, eventName, eventNote, date, time, updated_by_name] = userOptions.data[index];

			const dateTime = [date, time].join(", ");

			return `
				<div>
					<div class="px-sm py-xxs text-accent-400 text-body3">${dateTime ?? ""}</div>
					<hr />
					<div class="flex flex-col p-sm gap-md">
						${
							eventNote ? `<span class="ms-7 !leading-[0] text-body3 text-accent-400">${eventName}</span>` : ``
						}
						<div class="flex gap-xs items-center">
							<img src="${EventIconPath[eventName]}" />
							<div class="text-body2 text-accent-500 !w-[12rem] break-words truncate">${eventNote ?? eventName}</div>
						</div>
					</div>
					<hr />
					<div class="flex justify-end px-sm py-xxs text-accent-400 text-body3">Recorded by ${updated_by_name ?? "N/A"}</div>
				</div>
			`;
		} else {
			const [x, y, temp, pr, date, time, updated_by_name] = userOptions.data[index];

			const dateTime = [date, time].join(", ");

			return `
				<div>
					<div class="px-sm py-xxs text-accent-400 text-body3">${dateTime ?? ""}</div>
					<hr />
					<div class="flex p-sm gap-md">
						<div class="w-1/2 flex gap-xs">
							<img src="/assets/icons/temperature-legend.svg" />
							<div class="flex flex-col gap-xxs">
								<span class="text-accent-400 text-body3">Temp (°C)</span>
								<span class="text-accent-500 text-body2">${temp ?? "-"}</span>
							</div>
						</div>
						<div class="w-1/2 flex gap-xs">
							<img src="/assets/icons/pr_legend.svg" />
							<div class="flex flex-col gap-xxs">
								<span class="text-accent-400 text-body3">PR (bpm)</span>
								<span class="text-accent-500 text-body2">${pr ?? "-"}</span>
							</div>
						</div>
					</div>
					<hr />
					<div class="flex justify-end px-sm py-xxs text-accent-400 text-body3">Recorded by ${updated_by_name ?? "N/A"}</div>
				</div>
			`;
		}
	}
}
