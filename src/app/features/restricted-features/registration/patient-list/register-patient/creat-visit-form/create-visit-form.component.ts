import { EMPTY, forkJoin, Observable, of, timer } from 'rxjs';
import { finalize, map, switchMap } from "rxjs/operators";
import moment, { Moment } from "moment";

import { DOCUMENT } from "@angular/common";
import {
	Component,
	Inject,
	Input,
	OnChanges,
	OnDestroy,
	OnInit,
	Renderer2,
	SimpleChanges,
	ViewChild
} from "@angular/core";
import { FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { InstitutionTypeWrapperComponent } from "@shared/components/wrapper/institution-type-wrapper/institution-type-wrapper.component";
import { DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT, TIME_PAYLOAD_FORMAT } from "@shared/constants/date-time";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH } from "@shared/constants/utility";
import { AppointmentStatusEnum, OpdVisitStatusEnum } from "@shared/enums/appointment-status.enum";
import { AppointmentTypeEnum } from "@shared/enums/appointment-type.enum";
import { ArrivalStatusEnum } from "@shared/enums/arrival-status.enum";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { MsoTypeEnum } from "@shared/enums/mso-type.enum";
import { NurseStationTypeEnum } from "@shared/enums/nurse-station-type.enum";
import { SeverityEnum } from "@shared/enums/severityEnum";
import {
	addTimeDuration,
	formatDateTime,
	formatLocalDateTime,
	getCurrentDateTime,
	getCurrentLocalDateTime,
	getUTCEndOfDay,
	getUTCStartOfDay
} from "@shared/functions/date.functions";
import {
	disableFormControls,
	enableFormControls,
	getRadioButtonInfoFromMasterData
} from "@shared/functions/form.functions";
import { getSeverityStatusColor, getSeverityStatusIcon } from "@shared/functions/mass-add-utility.function";
import { translateFirstLastName } from "@shared/functions/translation.functions";
import { generateTimeSlots, getCurrentInstitution, getNumberFromString } from "@shared/functions/utility.functions";
import { validatorFnType } from "@shared/models/computed-types/types";
import { CreateVisitForm, CreateVisitFormModel } from "@shared/models/forms/visit.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IDoctorInfo } from "@shared/models/interfaces/http/IStaff";
import { AppointmentViewModel } from "@shared/models/view/appointment.view";
import { PatientViewModel } from "@shared/models/view/patient.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { AppointmentWrapperService } from "@shared/services/local-services/wrapper/appointment-wrapper.service";
import { ClinicWrapperService } from "@shared/services/local-services/wrapper/clinic-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { DepartmentWrapperService } from "@shared/services/local-services/wrapper/department-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { NurseStationWrapperService } from "@shared/services/local-services/wrapper/nurse-station-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { CancelVisitDialogComponent } from "./cancel-visit-dialog/cancel-visit-dialog.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { ISchedulePlanFilters } from "@shared/models/interfaces/filters/IScheduleMasterStaffFilters";
import { ScheduleAppointmentViewModal } from "@shared/models/view/schedule-appointment.view";
import { DutyTypeEnum } from "@shared/enums/schedule-master.enum";
import { ScheduleMasterWrapperService } from "@shared/services/local-services/wrapper/schedule-master-wrapper.service";
import { isArray } from 'lodash';
import { IPatientOrderOutlet } from '@shared/models/interfaces/http/IPatientOrderOutlet';
import { PatientOrderWrapperService } from '@shared/services/local-services/wrapper/patient-order-wrapper.service';
import { TelemedShippingTypeEnum } from '@shared/enums/telemed-shipping-type.enum';
import { AddressTranslationPipe } from '@shared/pipes/address-translation.pipe';
import { OpdVisitTypeEnum } from '@shared/enums/opd-visit-type.enum';
import { PriorityEnum } from '@shared/enums/priority.enum';

@Component({
	selector: "app-create-visit-form",
	templateUrl: "./create-visit-form.component.html",
	styleUrls: ["./create-visit-form.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "registration" }]
})
export class CreateVisitFormComponent extends BaseComponent implements OnInit, OnDestroy, OnChanges {
	@ViewChild(InstitutionTypeWrapperComponent) institutionTypeWrapper: InstitutionTypeWrapperComponent;
	@ViewChild("station") station: SelectComponent;
	@Input() showAddMoreOption = false;
	@Input() isMassAddVisit = false;
	savedVisits: CreateVisitFormModel[] = [];
	@Input() isEditVisit: boolean = false;
	@Input() isViewVisit: boolean = false;
	@Input() isAppointmentVisit: boolean = false;
	@Input() patientDetails: PatientViewModel;
	@Input() appointmentId: string = "";
	@Input() appointmentData: any = {};
  @Input() isDisabled: boolean = false;
  @Input() newData: boolean = false;
  @Input() defaultSeverity: string = SeverityEnum.NORMAL;
	visitForm: FormGroup<CreateVisitForm>;
  institutionId: string;
	todayDate = getCurrentLocalDateTime();
	editIndex = -1;

	radioSeverity: IMasterData[] = [];
	msoTypes: IMasterData[] = [];
	radioSeverityType: IRadio[] = [];
	radioMSOType: IRadio[] = [];
	masterDataEnum = MasterDataEnum;
	organizationId: string;
	isResetNursingStation = false;
	isResetDoctor = false;
	isResetDepartment = false;
	stationType: number;
	staffTypeId: number;
	facilityResourceType: number;
	isVisitCanceling: boolean = false;

	locallyAddedVisit: CreateVisitFormModel[] = [];

	//flags
	institutionResetFlag: boolean = false;
	institutionEditFlag: boolean = false;
	departmentEditFlag: boolean = false;
	doctorEditFlag: boolean = false;
	visitTypeEditFlag: boolean = false;
	stationEditFlag: boolean = false;
	noteEditFlag = false;
	timeSlotEditFlag = false;
	appointmentTypesData: Array<AutoCompleteOption<IMasterData>> = [];
	pageConfig: ICommonFilters = {
		q: {
			filters: {},
			searches: {},
			pageSize: DEFAULT_PAGE_SIZE
		},
		page: 1
	};
	isAppointmentLoading = false;
	patientId: string;
  showDoctor: boolean = true;

  public telemedShippingTypeEnum = TelemedShippingTypeEnum;
  public outletsList: Array<AutoCompleteOption<IPatientOrderOutlet>> = [];
  public showShippingOption: boolean = false;
  public showDepartmentOption: boolean = true;
  public showNurseStationOption: boolean = true;
  public showDoctorOption: boolean = true;
  public shippingOption: IMasterData[] = [];
  public shippingOptionType: IRadio[] = [];
  public postalServiceOption: IRadio[] = [
    {
      value: "primary_address"
    },
    {
      value: "address"
    }
  ];
  public showPrimaryAddressControl: boolean = false;
  public isPostalServiceAddressDisabled: boolean = true;
  public patientPrimaryAddress: string | null;

	setVisitNumber: string | null;
	public isSlotReset: boolean = false;

	currentDate = getCurrentLocalDateTime(DAYJS_DATE_FORMAT);
	currentTime = getCurrentLocalDateTime(TIME_PAYLOAD_FORMAT);

  protected readonly OpdVisitTypeEnum = OpdVisitTypeEnum;

	private visitId: string | null;
  private isCLickedFromEdit: boolean;

	constructor(
		private router: Router,
		private route: ActivatedRoute,
		private formBuilder: FormBuilder,
		private autocompleteService: AutocompleteService,
		private masterDataService: MasterDataService,
		private hospitalWrapperService: HospitalWrapperService,
		private clinicWrapperService: ClinicWrapperService,
		private nurseStationWrapperService: NurseStationWrapperService,
		private staffWrapperService: StaffWrapperService,
		private companyWrapperService: CompanyWrapperService,
		private utilityService: UtilityService,
		private appointmentWrapperService: AppointmentWrapperService,
		@Inject(DOCUMENT) private document: Document,
		private renderer: Renderer2,
		private departmentWrapperService: DepartmentWrapperService,
		private matDialog: MatDialog,
		private translocoService: TranslocoService,
		private _scheduleMasterWrapperService: ScheduleMasterWrapperService,
    private patientOrderWrapperService: PatientOrderWrapperService,
    private addressTranslationPipe: AddressTranslationPipe
	) {
		super();
	}

	items: Array<AutoCompleteOption<any>> = [];

	options: Array<AutoCompleteOption<any>> = [];

	appointmentTypes = (pageConfig: ICommonFilters, search: string) => {
		const visitType = this.visitForm.controls.visitType.value;
		pageConfig.q.selectedIdOnTop = visitType ? [visitType] : [];
		pageConfig.q.searches = { ...pageConfig.q.searches, title: search };
		return this.autocompleteService.getMasterType(MasterDataEnum.VISIT_TYPES, pageConfig).pipe(
			map((res: any) =>
				res.map((item: any) => ({
					id: item.id,
					value: item.value,
					data: item.data
				}))
			),
			map((mappedVist: any) =>
				mappedVist.filter((item: any) => !["Consult", "Transfer", "Appointment"].includes(item.value))
			)
		);
	};

	getStaffType = () => {
		this.staffWrapperService
			.getAllStaffType(true)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (items = []) => {
					const doctors = [];
					const otherMedStaff = [];

					for (const staffType of items) {
						if (staffType.label === "Doctor") {
							doctors.push(staffType.idInt);
						} else {
							otherMedStaff.push(staffType.idInt);
						}
					}

					this.items = [
						{
							id: "doctor",
							value: "Doctor",
							data: doctors
						},
						{
							id: "Other Med.Staff",
							value: "Other Med.Staff",
							data: otherMedStaff
						}
					];
					this.staffTypeId = this.items[0].id;
				}
			});
	};

	getStaff = (pageConfig: ICommonFilters, search?: string) => {
		const data = this.items.find(item => item.id === this.staffTypeId)?.data;
		const filters = {
			status: true,
			organizationIdUlid: this.organizationId,
			medicalPartyTypes: data,
			department: this.visitForm.controls.departmentId.value
		};

		const searches = { staffFullName: search };
		const value = this.visitForm.getRawValue();

		const updatedFilter: ICommonFilters = {
			...pageConfig,
			page: pageConfig.page ?? 1,
			q: {
				...pageConfig.q,
				filters,
				searches,
				selectedIdOnTop: [],
				pageSize: pageConfig.q.pageSize ?? DEFAULT_PAGE_SIZE
			}
		};

		if (this.visitForm.controls.doctor.value) {
			updatedFilter.q.selectedIdOnTop = [this.visitForm.controls.doctor.value];
		}

		return this.staffWrapperService.getAllStaffAutoComplete(this.organizationId, updatedFilter);
	};

	departmentList = (pageConfig: ICommonFilters) => {
		const departmentId = this.visitForm.controls.departmentId.value;
		pageConfig.q.selectedIdOnTop = departmentId ? [departmentId] : [];
		pageConfig.q.filters = { parentMsoIdUlid: this.institutionId || getCurrentInstitution() };
		pageConfig.q.searches = { ...pageConfig.q.searches };
		return this.departmentWrapperService.getDepartmentForAutoComplete(pageConfig);
	};

	nursingStation = (pageConfig: ICommonFilters, search: string) => {
		const nurseStationId = this.visitForm.controls.nursingStation.value;
		pageConfig.q.selectedIdOnTop = nurseStationId ? [nurseStationId] : [];
		pageConfig.q.filters = {
			department: this.visitForm.controls.departmentId.value as string,
			facilityResourceType: this.facilityResourceType,
			status: true
		};
		return this.nurseStationWrapperService.getAllNurseStationForAutoComplete(pageConfig);
	};

	ngOnInit() {
		this.getCompanyDetails();
		this.handleParams();
		this.getPatientAppointments();
		this.initializeForm();
		this.getSeverities();
		this.getStaffType();
		this.getFacilityStationTypeEnum();
		this.addOverlayToolTip();
    this.getOutlets();
    this.getShippingOptions();

		this.visitForm.controls.startTime.valueChanges
      .pipe(this.formControlChangePickUntil())
      .subscribe(res => {
				this.setEndTime(res!);
			});
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes["savedVisits"] && this.savedVisits.length) {
			if (this.isAppointmentVisit) {
				this.patchAppointment();
			}
			if (this.isEditVisit) {
				this.setLocalVisit();
			}
		}
		if (changes["appointmentData"] && !changes["appointmentData"].isFirstChange()) {
			this.visitForm.patchValue({
				appointmentIdUlid: this.appointmentData?.meta?.appointmentUuid,
				appointmentNote: this.appointmentData?.meta?.appointmentNote,
				departmentId: this.appointmentData?.meta?.departmentUuid,
				departmentName: this.appointmentData?.meta?.departmentName,
				doctor: this.appointmentData?.meta?.doctorUuid,
				doctorValue: this.appointmentData?.meta?.doctorName,
				nursingStation: this.appointmentData?.meta?.stationUuid,
				nursingStationValue: this.appointmentData?.meta?.stationName
			});

			this.station.loadDataFromServer();
			this.editDoctorFlag();
			this.editVisitTypeFlag();
			this.editNoteFlag();
			this.selectTimeSlotOnTime();
			this.setDefaultArrivalStatus();
		}
    if (changes["patientDetails"]) {
      if (!this.patientDetails.address || this.patientDetails.address.length === 0) return;

      const patientPrimaryAddress = this.patientDetails.address.find((patientDetails) => patientDetails.isPrimaryAddress)

      if (!patientPrimaryAddress || Object.keys(patientPrimaryAddress).length === 0) return;

      this.patientPrimaryAddress = this.addressTranslationPipe.transform(patientPrimaryAddress);
      this.visitForm.controls.telemedShippingPrimaryAddress.setValue(this.patientPrimaryAddress);
      this.showPrimaryAddressControl = true;
		}

		if(changes["defaultSeverity"] && !changes["defaultSeverity"].isFirstChange()) {
			this.setDefaultSeverity();
		}
	}

  setEndTime(startTime: string){
    const hour = startTime.split(":");
		if (hour[0] === "23") {
			this.visitForm.controls.endTime.setValue("23:59");
		} else {
			this.visitForm.controls.endTime.setValue(addTimeDuration(startTime, 1, "hour"));
		}
  }

	handleParams() {
		this.patientId = this.route.snapshot.params["patientId"];
		this.visitId = this.route.snapshot.params["visitId"];
	}

	addOverlayToolTip() {
		this.renderer.addClass(this.document.body, "tooltip-overlay-container");
	}

	removeOverlayToolTip() {
		this.renderer.removeClass(this.document.body, "tooltip-overlay-container");
	}

	getFacilityStationTypeEnum() {
		forkJoin([
			this.masterDataService.getMasterTypes(MasterDataEnum.FACILITY_RESOURCE_TYPES),
			this.masterDataService.getMasterTypes(MasterDataEnum.NURSE_STATION_TYPES)
		])
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.facilityResourceType = response[0].items.find(
						value => value.label === FacilityResourceTypesEnum.NURSE_STATION
					)?.idInt as number;
					this.stationType = response[1].items.find(value => value.label === NurseStationTypeEnum.OPD)?.idInt as number;
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	getSeverities() {
		this.masterDataService
			.getMasterTypes(MasterDataEnum.SEVERITY)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.radioSeverity = response.items;
					this.radioSeverityType = response.items.map(type => getRadioButtonInfoFromMasterData(type));
					this.setDefaultSeverity();
				}
			});
	}

  public getShippingOptions() {
		this.masterDataService
			.getMasterTypes(MasterDataEnum.TELEMED_SHIPPING_TYPE)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.shippingOption = response.items;
					this.shippingOptionType = response.items.map(type => getRadioButtonInfoFromMasterData(type));
				}
			});
	}

  public getOutlets() {
    this.patientOrderWrapperService.getOutletAutoCompeleteOptions({
      page_no: 1,
      page_size: 100,
      is_active: 1,
      sort_as: "desc",
      sort_on: "updated_at",
    }).pipe(this.pickFirstOrUntil()).subscribe({
      next: (res: any) => this.outletsList = res?.content ?? [],
      error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
    });
  }

	getCompanyDetails() {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.organizationId = response?.idUlid;
					this.isResetDoctor = !this.isResetDoctor;
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	getPatientAppointments() {
		if (!this.isMassAddVisit) {
			this.pageConfig.q.filters = {
				...this.pageConfig.q.filters
				// fromApptDatetime: getUTCStartOfDay(),
				// toApptDatetime: getUTCEndOfDay()
			};
			if (this.isEditVisit) {
				this.pageConfig.q.filters = {
					...this.pageConfig.q.filters,
					fromVisitDatetime: getUTCStartOfDay(),
					toVisitDatetime: getUTCEndOfDay()
				};
			}
			this.isAppointmentLoading = true;
			let masterType;
			if (this.isEditVisit && !this.isViewVisit) {
				masterType = {
					dataEnum: MasterDataEnum.VISIT_STATUS,
					includeKeys: [OpdVisitStatusEnum.CHECKED_IN]
				};
			} else {
				masterType = {
					dataEnum: MasterDataEnum.APPOINTMENT_STATUS,
					includeKeys: [AppointmentStatusEnum.CHECKED_IN, AppointmentStatusEnum.SCHEDULED, AppointmentStatusEnum.RE_SCHEDULED]
				};
			}

			if (this.isViewVisit) {
				masterType = {
					dataEnum: MasterDataEnum.VISIT_STATUS,
					includeKeys: [OpdVisitStatusEnum.COMPLETED]
				};
			}

			this.masterDataService
				.getMasterTypes(masterType.dataEnum, masterType.includeKeys)
				.pipe(
					this.pickFirstOrUntil(),
					switchMap(response => {
						const statuses = response.items.map((item: IMasterData) => item.idInt);

						let obs$: Observable<any>;
						if (this.isEditVisit) {
							this.pageConfig.q.filters = {
								...this.pageConfig.q.filters,
								visitStatuses: statuses
							};
							obs$ = this.appointmentWrapperService.getPatientVisit(this.patientId, this.pageConfig);
						} else {
							this.pageConfig.q.filters = {
								...this.pageConfig.q.filters,
								appointmentStatuses: statuses
							};
							obs$ = this.appointmentWrapperService.getPatientAppointment(this.patientId, this.pageConfig);
						}

						if(this.visitId) {
							obs$ = this.appointmentWrapperService.getVisitById(this.visitId);
						}

						return obs$;
					})
				)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => {
						this.isAppointmentLoading = false;
					})
				)
				.subscribe({
					next: response => {
            if(isArray(response)){
              this.institutionId = (response.find((visit: any) => visit.appointmentIdUlid === this.appointmentId) || {})?.institutionId;
            }
            else {
              this.institutionId = response.institutionId
            }
						let visitData;
						if(this.visitId) {
							visitData = [response] as VisitViewModel[];
						} else {
							visitData = this.isEditVisit ? (response as VisitViewModel[]) : (response as AppointmentViewModel[]);
						}
						this.savedVisits = visitData.map((item: VisitViewModel | AppointmentViewModel) => {
							const visit = CreateVisitFormModel.mapForFormModel(item);
							visit.isSavedVisit = true;
							return visit;
						});
						this.setLocalVisit();
						this.patchAppointment();
					}
				});
		}

	}

	// msoTypeChanged(selectedType?: number) {
	// 	const selectedMsoType = this.msoTypes.find(type => type.idInt === selectedType);
	// 	if (selectedMsoType) {
	// 		this.visitForm.controls.msoTypeValue.patchValue(selectedMsoType.label);
	// 	}
	// 	this.visitForm.controls.instituteId.reset();
	// }

	onSeverityChange(selectedType: number) {
		const selectedMsoType = this.radioSeverity.find(type => type.idInt === selectedType);
		if (selectedMsoType) {
			this.visitForm.controls.severityTypeValue.patchValue(selectedMsoType.label);
		}
	}

  public onShippingOptionChange(selectedType: number) {
    const selectedShippingOptionType = this.shippingOption.find(type => type.idInt === selectedType);
    if (selectedShippingOptionType) {
      this.visitForm.controls.telemedShippingTypeValue.patchValue(selectedShippingOptionType.label);
    }
    if (this.visitForm.controls.telemedShippingTypeValue.value === TelemedShippingTypeEnum.POSTAL_SERVICE) {
      this.visitForm.controls.telemedShippingOutlet.reset();
      this.visitForm.controls.postalServiceType.setValue('primary_address');
      this.visitForm.controls.telemedShippingPrimaryAddress.setValue(this.patientPrimaryAddress);

      if (!this.showPrimaryAddressControl) {
        this.visitForm.controls.telemedShippingAddress.setValidators([Validators.required]);
        this.visitForm.controls.telemedShippingAddress.updateValueAndValidity();
      }
    } else if (this.visitForm.controls.telemedShippingTypeValue.value === TelemedShippingTypeEnum.PICKUP) {
      this.visitForm.controls.postalServiceType.reset();
      this.visitForm.controls.telemedShippingPrimaryAddress.reset();
      this.visitForm.controls.telemedShippingAddress.reset();
      this.visitForm.controls.telemedShippingAddress.setValidators([]);
      this.visitForm.controls.telemedShippingAddress.updateValueAndValidity();
    }
	}

  public onPostalServiceChange(selectedType: string) {
    if (selectedType === 'primary_address') {
      this.isPostalServiceAddressDisabled = true;
      this.visitForm.controls.telemedShippingAddress.setValidators([]);
      this.visitForm.controls.telemedShippingAddress.updateValueAndValidity();
      this.visitForm.controls.telemedShippingAddress.reset();
      this.visitForm.controls.telemedShippingPrimaryAddress.setValue(this.patientPrimaryAddress);
    } else if (selectedType === 'address') {
      this.isPostalServiceAddressDisabled = false;
      this.visitForm.controls.telemedShippingAddress.setValidators([Validators.required]);
      this.visitForm.controls.telemedShippingAddress.updateValueAndValidity();
    }
	}

	onTriageSelected(isChecked: boolean) {
		this.visitForm.patchValue({
			doctor: null,
			doctorValue: null,
			nursingStation: null,
			nursingStationValue: null,
			departmentId: null,
			departmentName: null
		});
		if (isChecked) {
			this.visitForm.controls.doctor.disable();
			this.visitForm.controls.nursingStation.disable();
			this.visitForm.controls.departmentId.disable();
			this.visitForm.controls.departmentId.removeValidators(Validators.required);
			this.visitForm.controls.nursingStation.removeValidators(Validators.required);
		} else {
			this.visitForm.controls.doctor.enable();
			this.visitForm.controls.nursingStation.enable();
			this.visitForm.controls.departmentId.enable();
			this.visitForm.controls.departmentId.addValidators(Validators.required);
			this.visitForm.controls.nursingStation.addValidators(Validators.required);
		}
		this.visitForm.updateValueAndValidity();
	}

	// setEntityName(institution: string | void) {
	// 	if (institution) {
	// 		this.visitForm.controls.instituteName.patchValue(institution);
	// 	}
	// 	this.isResetDepartment = !this.isResetDepartment;
	// }

	onDateChanged(selectedDate: Moment) {
		if (selectedDate.format(DAYJS_DATE_FORMAT) !== this.currentDate) {
			this.visitForm.controls.timeSlot.reset();
		} else {
			this.setDefaultTimeSlot();
		}
		this.editTimeSlotFlag();
	}

	onDateReset() {
		this.editTimeSlotFlag();
		this.setDefaultTimeSlot();
	}

	setVisitTimeSlot(data: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		if (data) {
			const timeSlotArr = ((data as AutoCompleteOption<any>).value as string).split(" - ");
			this.visitForm.controls.startTime.patchValue((data as AutoCompleteOption<any>).data.start_time);
			this.visitForm.controls.endTime.patchValue((data as AutoCompleteOption<any>).data.end_time);
		}
	}

	setDepartmentName(data: Array<AutoCompleteOption<IMasterData>> | AutoCompleteOption<IMasterData>) {
		if (!Array.isArray(data) && data) {
			this.visitForm.controls.departmentName.patchValue(data.value as string);
		}
    if(!this.isCLickedFromEdit){
      this.isResetNursingStation = !this.isResetNursingStation;
      this.isResetDoctor = !this.isResetDoctor;
    }
    this.isCLickedFromEdit = false;
		this.isSlotReset = !this.isSlotReset;
	}

	initializeForm() {
		this.visitForm = this.formBuilder.group<CreateVisitForm>(new CreateVisitForm());
		this.currentTime = getCurrentLocalDateTime(TIME_PAYLOAD_FORMAT);
		this.visitForm.controls.startTime.setValue(this.currentTime);
		this.setDefaultArrivalStatus();
		this.setDefaultTimeSlot();
	}

	patchAppointment() {
		if (this.isAppointmentVisit && this.appointmentId && this.savedVisits.length) {
			const latestVisit = this.savedVisits.find(visit => visit.appointmentIdUlid === this.appointmentId);
			if (latestVisit) {
				this.setVisitNumber = latestVisit?.visitNumber as string;
				this.visitForm.patchValue(latestVisit);
				// this.visitForm.controls.visitType.setValue(null);
				this.patchVisitType(latestVisit.visitTypeValue as string);
				this.editVisitTypeFlag();
				this.editDepartmentFlag();
				this.editStationFlag();
				this.editNoteFlag();
				this.selectTimeSlotOnTime();
				// this.editTimeSlotFlag();
				this.setDefaultArrivalStatus();
			}
		}
    if(this.newData){
      this.visitForm.controls.timeSlot.reset();
      this.visitForm.controls.startTime.setValue(getCurrentLocalDateTime(TIME_PAYLOAD_FORMAT));
      this.visitForm.controls.date.setValue(getCurrentLocalDateTime(DATE_PAYLOAD_FORMAT));
    }
	}

	private patchVisitType(visitTypeLabel: string) {
		this.autocompleteService.getMasterType(MasterDataEnum.VISIT_TYPES).subscribe({
			next: response => {
				if (response) {
					const type = response.find(item => item.value === visitTypeLabel);
					if (type) {
						this.visitForm.controls.visitType.patchValue(type?.id);
						this.visitForm.controls.visitTypeValue.patchValue(type?.value as string);
					}
				}
			}
		});
	}

	private setLocalVisit() {
		if (this.isEditVisit && this.savedVisits.length) {
			this.locallyAddedVisit = [...this.savedVisits];
		}
	}

	private setDefaultArrivalStatus() {
		this.autocompleteService.getMasterType(MasterDataEnum.ARRIVAL_STATUS).subscribe({
			next: response => {
				this.visitForm.controls.arrivalStatusId.patchValue(
					response.find(data => data.value === ArrivalStatusEnum.WALK)?.id as number
				);
			}
		});
	}

	private setDefaultTimeSlot() {
		if (this.isAppointmentVisit) {
			this.selectTimeSlotOnTime();
		}
	}

	private selectTimeSlotOnTime() {
		const startTime = this.visitForm.value.startTime ?? "";
		const endTime = this.visitForm.value.endTime ?? "";
		this.visitForm.patchValue({
			timeSlot: startTime + " - " + endTime
		});
	}

	onVisitTypeSelect(visitType: Array<AutoCompleteOption<IMasterData>> | AutoCompleteOption<IMasterData>) {
		if (!visitType) return;
		this.visitForm.controls.visitTypeValue.setValue((visitType as AutoCompleteOption<IMasterData>).value as string);
	}

	onDepartmentSelect(department: Array<AutoCompleteOption<IMasterData>> | AutoCompleteOption<IMasterData>) {
		if (!department) return;
		this.visitForm.controls.visitTypeValue.setValue((department as AutoCompleteOption<IMasterData>).value as string);
	}

	onSelectionChange(
		selectionValue: any,
		control: FormControl,
		isVisitTypeControl = false
	) {
		if (!control || !selectionValue) {
			isVisitTypeControl && this.resetVisitFormDate(false);
			return;
		}
		control.setValue((selectionValue as AutoCompleteOption<IMasterData>).value as string);

    if(isVisitTypeControl) {
      if (isVisitTypeControl && selectionValue?.value === OpdVisitTypeEnum.NURSE_VISIT) {
        this.showDoctor = false;
      } else {
        this.showDoctor = true;
      }

			if (isVisitTypeControl && selectionValue?.value === OpdVisitTypeEnum.EMERGENCY_AND_ACCIDENT) {
				const emergencyPriority = this.radioSeverityType.find(_x => _x.label === PriorityEnum.EMERGENCY);

				this.visitForm.patchValue({
					severityTypeId: emergencyPriority?.value,
					severityTypeValue: emergencyPriority?.label,
				});
			}
    }

		if (isVisitTypeControl) {
      if (
				((selectionValue as AutoCompleteOption<IMasterData>).value as string) === AppointmentTypeEnum.WALK_IN 
        || ((selectionValue as AutoCompleteOption<IMasterData>).value as string) === OpdVisitTypeEnum.EMERGENCY_AND_ACCIDENT
        || ((selectionValue as AutoCompleteOption<IMasterData>).value as string) === OpdVisitTypeEnum.CHECKUP
			) {
				this.resetVisitFormDate(true, getCurrentLocalDateTime());
			}
      else {
				this.resetVisitFormDate(false);
			}
		}

    if (isVisitTypeControl) {
      if (selectionValue?.value === OpdVisitTypeEnum.TELEMED) {
        this.showShippingOption = true;
        this.setDefaultTelemedShipping();
      } else {
        this.showShippingOption = false;
        this.resetTelemedShippingControls();
      }
    }

    if (isVisitTypeControl) {
      if (selectionValue?.value === OpdVisitTypeEnum.PREVENTIVE_MEDICINE) {
        this.showDepartmentOption = false;
        this.showNurseStationOption = false;
        this.showDoctorOption = false;
        this.visitForm.controls.nursingStation.removeValidators(Validators.required);
        this.visitForm.controls.departmentId.removeValidators(Validators.required);
      } else {
        this.showDepartmentOption = true;
        this.showNurseStationOption = true;
        this.showDoctorOption = true;
        this.visitForm.controls.nursingStation.addValidators(Validators.required);
        this.visitForm.controls.departmentId.addValidators(Validators.required);
      }

      this.visitForm.controls.nursingStation.updateValueAndValidity();
      this.visitForm.controls.departmentId.updateValueAndValidity();
    }
	}

  private enableShippingOptionInEdit (visitDetails: CreateVisitFormModel | null) {
    if (visitDetails?.visitTypeValue === OpdVisitTypeEnum.TELEMED) {
      this.showShippingOption = true;

      if (
        this.showPrimaryAddressControl &&
        this.visitForm.controls.telemedShippingTypeValue.value === TelemedShippingTypeEnum.POSTAL_SERVICE
      ) {
        this.visitForm.controls.telemedShippingPrimaryAddress.setValue(this.patientPrimaryAddress);
      }

      if (this.visitForm.controls.postalServiceType.value === 'address') {
        this.isPostalServiceAddressDisabled = false;
      } else if (this.visitForm.controls.postalServiceType.value === 'primary_address') {
        this.isPostalServiceAddressDisabled = true;
      }
    }
  }

	private resetVisitFormDate(isDisable: boolean, value: string | null = null) {
		this.visitForm.controls.date.setValue(value);
		isDisable ? this.visitForm.controls.date.disable() : this.visitForm.controls.date.enable();
	}

	onStaffTypeChanged = (value: any) => {
		this.staffTypeId = value.selectedItemId;
	};

  onStaffSelectionChanged = (value: any) => {
		this.isSlotReset = !this.isSlotReset;
	};

	onVisitAdded(isEditMode?: boolean) {
		this.visitForm.markAllAsTouched();
		this.visitForm.updateValueAndValidity();
		if (this.visitForm.invalid) {
			this.utilityService.scrollToError();
			return;
		}
		// FIXME: fix type
		// @ts-ignore
		const formValue: CreateVisitFormModel = this.visitForm.getRawValue();
		formValue.severityColor = getSeverityStatusColor(this.visitForm.controls.severityTypeValue.value as SeverityEnum);
		formValue.severityIcon = getSeverityStatusIcon(
			this.visitForm.controls.severityTypeValue.value?.toLowerCase() as SeverityEnum
		);
		if (isEditMode) {
			this.locallyAddedVisit.splice(this.editIndex, 1, formValue);
			this.editIndex = -1;
		} else {
			formValue.isSavedVisit = false;
			this.locallyAddedVisit.push(formValue);
		}
		this.resetForm();
	}

	resetForm() {
		this.editIndex = -1;
		enableFormControls(this.visitForm, [
			"doctor",
			"nursingStation",
			"departmentId",
			"msoTypeId",
			"instituteId",
			"visitType",
			"date",
			"timeSlot",
			"severityTypeId"
		]);
		this.visitForm.controls.departmentId.addValidators(Validators.required);
		this.visitForm.controls.nursingStation.addValidators(Validators.required);
		this.setVisitNumber = null;
		this.visitForm.reset();
		this.editNoteFlag();
		this.institutionTypeWrapper?.setDefaultMsoType();
		this.setDefaultSeverity();
		this.setDefaultTimeSlot();
		this.currentTime = getCurrentLocalDateTime(TIME_PAYLOAD_FORMAT);
		this.visitForm.controls.startTime.setValue(this.currentTime);
    this.setEndTime(this.visitForm.value.startTime!);
    this.showShippingOption = false;
	}

	deleteClickHandler(data: { index: number | null; visitDetails: CreateVisitFormModel | null }) {
		// if (this.locallyAddedVisit[index].) {
		// 	this.deletedContacts.push(this.locallyAddedRelationContactPerson[index].relatedPersonIdUlid as string);
		// }
		if (data.visitDetails?.isSavedVisit) {
			this.openCancelVisitDialog(data?.visitDetails);
			return;
		}
		this.locallyAddedVisit.splice(data.index as number, 1);
		this.editIndex = -1;
	}

	openCancelVisitDialog(visit?: CreateVisitFormModel, isCancelAll: boolean = false) {
		const cancelVisitChips = isCancelAll
			? this.savedVisits?.map(item => {
					return { id: item.visitIdUlid, value: item.visitNumber } as IChipSet;
			  })
			: [
					{
						id: (visit as CreateVisitFormModel).visitIdUlid,
						value: (visit as CreateVisitFormModel).visitNumber
					} as IChipSet
			  ];
		const matDialogRef = this.matDialog.open(CancelVisitDialogComponent, {
			autoFocus: false,
			width: DIALOG_WIDTH,
			data: {
				cancelVisitChips,
				isLoading: this.isVisitCanceling,
				description: this.translocoService.selectTranslate(
					"CANCEL_VISIT_DESCRIPTION",
					{ patientName: `"${translateFirstLastName(this.patientDetails, this.translocoService.getActiveLang())}"` },
					"registration"
				)
			}
		});

		matDialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (response) {
						const message = this.translocoService.translate("Patient visit cancelled successfully", {}, "registration");
						this.utilityService.showSnackBarCloseLabel(message);
						this.router.navigate(["..", "..", "completed"], { relativeTo: this.route });
					}
				}
			});
	}

	editClickHandler(data: { index: number | null; visitDetails: CreateVisitFormModel | null }) {
		this.resetForm();
		if (data.visitDetails?.isSavedVisit) {
      this.setControlDisableInEditVisit();
		}
		this.editIndex = data.index as number;
		this.setVisitNumber = data.visitDetails?.visitNumber as string;
		this.visitForm.patchValue(data.visitDetails as CreateVisitFormModel);
    this.enableShippingOptionInEdit(data.visitDetails);
		this.editInstitutionFlag();
		this.editTimeSlotFlag();
    this.isCLickedFromEdit = true;
	}

	editNoteFlag() {
		this.noteEditFlag = !this.noteEditFlag;
	}

	private getMsoTypes() {
		this.masterDataService
			.getMasterTypes(MasterDataEnum.MSO_TYPES)
			.pipe(
				this.pickFirstOrUntil(),
				map(response => response.items.filter(item => item.label !== MsoTypeEnum.DEPARTMENT))
			)
			.subscribe({
				next: response => {
					this.msoTypes = response;
					this.radioMSOType = response.map(type => getRadioButtonInfoFromMasterData(type));
					this.setDefaultMsoType();
				}
			});
	}

	private setDefaultMsoType() {
		if (!this.isAppointmentVisit) {
			this.visitForm.patchValue(
				{
					msoTypeId: this.msoTypes[0].idInt,
					msoTypeValue: this.msoTypes[0].label
				},
				{ emitEvent: false }
			);
		}
	}

	private setControlDisableInEditVisit() {
		disableFormControls(this.visitForm, [
			"msoTypeId",
			"instituteId",
			"visitType",
			"date",
			"timeSlot",
		]);
	}

	private setDefaultSeverity() {
		if (this.radioSeverity.length > 0) {
			const defaultSeverity = this.radioSeverity.find(item => item.label === this.defaultSeverity);
			this.visitForm.patchValue(
				{
					severityTypeId: defaultSeverity?.idInt || this.radioSeverity[0]?.idInt,
					severityTypeValue: defaultSeverity?.label || this.radioSeverity[0]?.label
				},
				{ emitEvent: false }
			);
		}
	}

  private setDefaultTelemedShipping() {
		if (this.shippingOption.length > 0) {
			const defaultShippingOption = this.shippingOption.find(item => item.label === TelemedShippingTypeEnum.PICKUP);
			this.visitForm.patchValue(
				{
					telemedShippingType: defaultShippingOption?.idInt || this.shippingOption[0]?.idInt,
					telemedShippingTypeValue: defaultShippingOption?.label || this.shippingOption[0]?.label
				},
				{ emitEvent: false }
			);
		}
	}

  private resetTelemedShippingControls() {
    if (!this.showShippingOption) {
      this.visitForm.controls.telemedShippingType.reset();
      this.visitForm.controls.postalServiceType.reset();
      this.visitForm.controls.telemedShippingTypeValue.reset();
      this.visitForm.controls.telemedShippingOutlet.reset();
      this.visitForm.controls.telemedShippingPrimaryAddress.reset();
      this.visitForm.controls.telemedShippingAddress.reset();
      this.visitForm.controls.telemedShippingPrimaryAddress.setValidators([]);
      this.visitForm.controls.telemedShippingPrimaryAddress.updateValueAndValidity();
      this.visitForm.controls.telemedShippingAddress.setValidators([]);
      this.visitForm.controls.telemedShippingAddress.updateValueAndValidity();
    }
	}

	visitFormValue: validatorFnType<FormGroup<CreateVisitForm>> = () => ({
		group: this.visitForm,
		fields: [
			"endTime",
			"startTime",
			"date",
			"nursingStation",
			"instituteId",
			"departmentId",
			"visitType",
			"severityTypeId"
		]
	});

	private resetInstitutionFlag() {
		this.institutionResetFlag = !this.institutionResetFlag;
	}

	private editInstitutionFlag() {
		this.institutionEditFlag = !this.institutionEditFlag;
		this.editDepartmentFlag();
	}

	private editDepartmentFlag() {
		this.departmentEditFlag = !this.departmentEditFlag;
		this.editDoctorFlag();
		this.editStationFlag();
	}

	private editDoctorFlag() {
		this.doctorEditFlag = !this.doctorEditFlag;
	}

	private editVisitTypeFlag() {
		this.visitTypeEditFlag = !this.visitTypeEditFlag;
	}

	private editTimeSlotFlag() {
		this.timeSlotEditFlag = !this.timeSlotEditFlag;
	}

	private editStationFlag() {
		this.stationEditFlag = !this.stationEditFlag;
	}

	protected timeSlotListApi = (pageConfig: ICommonFilters, search: string) => {
		if (!this.visitForm.controls.doctor.value) {
			const currentTime = getCurrentLocalDateTime("HH:00");
			return of([...generateTimeSlots(currentTime, "24:00", "00:60", [])]);
		}

		const customFilter: ISchedulePlanFilters = {
			is_active: 1,
			date_range: {
				type: "exact",
				date: this.visitForm.controls.date.value
					? formatDateTime(this.visitForm.controls.date.value!, DAYJS_DATE_FORMAT)
					: getCurrentDateTime("DD-MM-YYYY").toString()
			},
			department_uuid: this.visitForm.controls.departmentId.value ?? undefined,
			doctor_uuid: this.visitForm.controls.doctor.value ? [this.visitForm.controls.doctor.value!] : undefined,
			station_uuid: this.visitForm.controls.nursingStation.value
				? this.visitForm.controls.nursingStation.value
				: undefined
		};

		let obs$: Observable<any> = of([]);

		if (!this.visitForm.controls.date.value) return obs$;

		if (this.visitForm.controls.doctor.value) {
			obs$ = this._scheduleMasterWrapperService.getScheduledAppointmentList(customFilter);
		} else if (this.visitForm.controls.nursingStation.value) {
			obs$ = this._scheduleMasterWrapperService.getScheduledStation(customFilter);
		}

		return obs$.pipe(
			map((res: ScheduleAppointmentViewModal[], index) => {
				const timeSlotList = [];

				for (const item of res) {
					if (item.duty_type?.name == DutyTypeEnum.OFF_DUTY) {
						continue;
					}
					const timeRange = item.slot_duration?.name ? `00:${getNumberFromString(item.slot_duration?.name)}` : "00:15";

					timeSlotList.push(
						...generateTimeSlots(
							item.start_time ? formatDateTime(item.start_time, TIME_PAYLOAD_FORMAT) : "00:00",
							item.end_time ? formatDateTime(item.end_time, TIME_PAYLOAD_FORMAT) : "24:00",
							timeRange,
							[],
							item.id,
							item
						)
					);
				}

				if (this.visitForm.controls.startTime.value && this.visitForm.controls.endTime.value) {
					const timeSlotIdMatchedAppointmentTime = timeSlotList.find(
						element =>
							element.data.start_time === this.visitForm.controls.startTime.value &&
							element.data.end_time === this.visitForm.controls.endTime.value
					);

					// if (timeSlotIdMatchedAppointmentTime) this.visitForm.controls.timeSlot.setValue(timeSlotIdMatchedAppointmentTime.id);
				}

				return timeSlotList;
			})
		);
	};

	override ngOnDestroy() {
		this.removeOverlayToolTip();
		super.ngOnDestroy();
	}
}
