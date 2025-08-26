import { EMPTY, forkJoin } from "rxjs";
import { finalize, map } from "rxjs/operators";
import moment, { Moment } from "moment";
import { Country } from "ngx-mat-intl-tel-input/lib/model/country.model";

import {
	ChangeDetectorRef,
	Component,
	EventEmitter,
	Input,
	OnChanges,
	OnDestroy,
	OnInit,
	Output,
	SimpleChanges,
	TemplateRef,
	ViewChild
} from "@angular/core";
import { FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT } from "@shared/constants/date-time";
import { ALPHA_NUMERIC_REGEXP, NUMBER_REGEXP } from "@shared/constants/regexp";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH, MODAL_HEIGHT_FULL, MODAL_WIDTH_FULL } from "@shared/constants/utility";
import { GenderEnum } from "@shared/enums/gender.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { NationalityEnum } from "@shared/enums/nationality.enum";
import { PatientStatusEnum } from "@shared/enums/patient-status.enum";
import { ReligionTypeEnum } from "@shared/enums/religion-type-enum";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { UploadImageEnum } from "@shared/enums/upload-file.enum";
import { formatDate, formatLocalDate, getCurrentDateTime, isSame } from "@shared/functions/date.functions";
import { base64ToBlob } from "@shared/functions/file-pond-utility-fuction";
import {
	getAgeFromDate,
	getDefaultAgeConfig,
	getRadioButtonInfoFromMasterData
} from "@shared/functions/form.functions";
import { checkForFirstNameRequiredValidation, isNullOrUndefined } from "@shared/functions/utility.functions";
import { PatientForm, PatientFormModel, PatientMedBenefitFormModel } from "@shared/models/forms/patient.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IAttachment } from "@shared/models/interfaces/http/IAttachment";
import { CardReaderDecodedDataViewModel } from "@shared/models/view/card-reader-decoded-data.view";
import { PatientViewModel } from "@shared/models/view/patient.view";
import { Person } from "@shared/models/view/person.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { ClinicHttpService } from "@shared/services/local-services/http/clinic-http.service";
import { HospitalHttpService } from "@shared/services/local-services/http/hospital-http.service";
import { StaffHttpService } from "@shared/services/local-services/http/staff-http.service";
import { NIDCardReaderService } from "@shared/services/local-services/state/nid-card-reader.service";
import { MeaWrapperService } from "@shared/services/local-services/wrapper/mea-wrapper.service";
import { PatientWrapperService } from "@shared/services/local-services/wrapper/patient-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { IInputAgeConfig } from "@ui/controls/input-formatted/input-age/input-age.interfaces";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { SelectComponent } from "@ui/controls/select/select.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import {
	CardReaderPatientMergeDialogComponent
} from "../../card-reader-patient-merge-dialog/card-reader-patient-merge-dialog.component";

import { PatientProfileSyncDialogComponent } from "./patient-profile-sync-dialog/patient-profile-sync-dialog.component";
import _ from "lodash";
import { MEABenefits } from "@shared/services/local-services/http/mea.service";

@Component({
	selector: "app-patient-information-form",
	templateUrl: "./patient-information-form.component.html",
	styleUrls: ["./patient-information-form.component.scss"],
	providers: [StaffWrapperService, StaffHttpService, HospitalHttpService, ClinicHttpService, {
		provide: TRANSLOCO_SCOPE, useValue: "registration"
	}]
})
export class PatientInformationFormComponent extends BaseComponent implements OnInit, OnChanges, OnDestroy {
	@ViewChild("doctorOptionTemplate") doctorOptionTemplate: TemplateRef<any>;
	@ViewChild("citizenNo") citizenNo: SelectComponent;
	@Input() isPopupView = false;
	@Input() patientDetails?: PatientViewModel;
	@Input() organizationId: string;

	@Output() getPatientDetails = new EventEmitter();
	@Output() duplicateChecking = new EventEmitter<{ isChecking: boolean; duplicateData?: Person[] }>();
	@Output() updateMEAPayerType = new EventEmitter<PatientMedBenefitFormModel[]>();
  @Output() isAlive: EventEmitter<boolean> = new EventEmitter<boolean>();

	basicDetailFormGroup: FormGroup<PatientForm>;
	inputDate = new FormControl("", [Validators.required]);
	radioSexTypes: Array<IRadio> = [];
	patientStatusTypes: Array<IRadio> = [];
	ageConfig: IInputAgeConfig;

	isBornToday = false;
	setDefaultValue: boolean = false;
  isNonThaiPatient: boolean = false;

	previousCitizenId: string;
	previousPassportId: string;
	previousNonThaiId: string;
	previousEmployeeId: string;

	todayDate = getCurrentDateTime();
	nationalityEnum = NationalityEnum;
	patientStatusEnum = PatientStatusEnum;
	uploadImageEnum = UploadImageEnum;
	religionTypeEnum = ReligionTypeEnum;
	isResetDoctor = false;
	isEditDoctor = false;

	duplicatePassport: Person[] = [];
	duplicateCitizen: Person[] = [];
	duplicateNonThaiId: Person[] = [];
	duplicateEmployeeId: Person[] = [];
	duplicatePatient: Person[] = [];

	pageConfig: ICommonFilters = {
		q: { filters: {}, searches: {}, pageSize: DEFAULT_PAGE_SIZE }, page: 1
	};

	titleGenderMapper: { [genderId: number]: GenderEnum } = {
		1: GenderEnum.MALE, 2: GenderEnum.FEMALE, 3: GenderEnum.UNKNOWN
	};

	thaiIdPassportCitizenIdValidator = {
		passport: true, thaiId: true, citizenId: true
	};

	currentNIDCardData: CardReaderDecodedDataViewModel | null;

	editProfilePic = false;

	protected isLoading: boolean = false;
	protected isSyncMEAData: boolean = false;
  isAlivePatient: boolean;

	constructor(private fb: FormBuilder, private router: Router, private activatedRoute: ActivatedRoute, private cd: ChangeDetectorRef, private patientWrapperService: PatientWrapperService, private meaWrapperService: MeaWrapperService, private autocompleteService: AutocompleteService, private staffWrapperService: StaffWrapperService, private translocoService: TranslocoService, private masterDataService: MasterDataService, private utilityService: UtilityService, private matDialog: MatDialog, private nidCardReaderService: NIDCardReaderService) {
		super();
	}

	getCitizenId = (pageConfig: ICommonFilters, search?: string) => {
		pageConfig.q.searches = { citizenId: search };
		const initialId = this.basicDetailFormGroup.controls.citizenCardNo.value;
		pageConfig.q.selectedIdOnTop = initialId ? [initialId] : [];
		return this.patientWrapperService.getCitizenIds(this.organizationId, pageConfig).pipe(map(response => {
			const ConcealPatient = this.patientDetails?.isConcealPatient ? this.patientDetails?.citizenId : this.currentNIDCardData?.citizenCardNo;

			if (ConcealPatient) {
				const data = [{ id: ConcealPatient, value: ConcealPatient }, ...response] as Array<AutoCompleteOption<{
					citizenId: string
				}>>;

				return data;
			}

			return response;
		}));
	};

	getPassportId = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.searches = { passport: search };
		const initialpassportNo = this.basicDetailFormGroup.controls.passportNo.value;
		pageConfig.q.selectedIdOnTop = initialpassportNo ? [initialpassportNo] : [];
		return this.patientWrapperService.getPassports(this.organizationId, pageConfig).pipe(map(response => {
			if (this.patientDetails?.isConcealPatient && this.patientDetails?.passport && pageConfig.page === 1) {
				const data = [{
					id: this.patientDetails?.passport, value: this.patientDetails?.passport
				}, ...response] as Array<AutoCompleteOption<{ passport: string }>>;
				return data;
			}
			return response;
		}));
	};

	getNonThaiId = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.searches = { nonThaiId: search };
		const initialnonThaiIdentificationNo = this.basicDetailFormGroup.controls.nonThaiIdentificationNo.value;
		pageConfig.q.selectedIdOnTop = initialnonThaiIdentificationNo ? [initialnonThaiIdentificationNo] : [];
		return this.patientWrapperService.getNonThaiIds(this.organizationId, pageConfig).pipe(map(response => {
			if (this.patientDetails?.isConcealPatient && this.patientDetails?.nonThaiId && pageConfig.page === 1) {
				const data = [{
					id: this.patientDetails?.nonThaiId, value: this.patientDetails?.nonThaiId
				}, ...response] as Array<AutoCompleteOption<{ nonThaiId: string }>>;
				return data;
			}
			return response;
		}));
	};

	initialsThai = (pageConfig: ICommonFilters, search: string) => {
		const initialId = this.basicDetailFormGroup.controls.initialsId.value;
		pageConfig.q.selectedIdOnTop = initialId ? [initialId] : [];
		const searchTitle = this.currentNIDCardData && this.currentNIDCardData.title_th ? this.currentNIDCardData.title_th : search;
		pageConfig.q.searches = { ...pageConfig.q.searches, title: searchTitle };

		return this.autocompleteService
			.getMasterType(MasterDataEnum.INITIALS, pageConfig, "all", TranslationLanguageEnum.THAI, true)
			.pipe(map(response => {
				if (this.currentNIDCardData && this.currentNIDCardData.title) {
					const title = response.find(item => item.value === this.currentNIDCardData?.title_th);
					if (title) {
						this.basicDetailFormGroup.controls.initialsThaiId.patchValue(title.id);
						this.basicDetailFormGroup.controls.initialsId.patchValue(title.id);
					}
				}
				return response;
			}));
	};

	initialsEng = (pageConfig: ICommonFilters, search: string) => {
		const initialId = this.basicDetailFormGroup.controls.initialsId.value;
		pageConfig.q.selectedIdOnTop = initialId ? [initialId] : [];
		const searchTitle = this.currentNIDCardData && this.currentNIDCardData.title_th ? this.currentNIDCardData.title_th : search;
		pageConfig.q.searches = { ...pageConfig.q.searches, title: searchTitle };
		return this.autocompleteService.getMasterType(MasterDataEnum.INITIALS, pageConfig, "all", TranslationLanguageEnum.ENGLISH, true);
	};

	nationality = (pageConfig: ICommonFilters, search: string) => {
		const initialId = this.basicDetailFormGroup.controls.nationalityId.value;
		pageConfig.q.selectedIdOnTop = initialId ? [initialId] : [];
		pageConfig.q.searches = { ...pageConfig.q.searches, title: search };

		return this.autocompleteService.getMasterType(MasterDataEnum.NATIONALITY);
	};

	bloodGroups = (pageConfig: ICommonFilters, search: string) => {
		return this.autocompleteService.getMasterType(MasterDataEnum.BLOOD_GROUPS);
	};

	rhFactors = (pageConfig: ICommonFilters, search: string) => {
		return this.autocompleteService.getMasterType(MasterDataEnum.RH_FACTOR);
	};

	religion = (pageConfig: ICommonFilters, search: string) => {
		const initialId = this.basicDetailFormGroup.controls.religionId.value;
		pageConfig.q.selectedIdOnTop = initialId ? [initialId] : [];
		pageConfig.q.searches = { ...pageConfig.q.searches, title: search };

		return this.autocompleteService.getMasterType(MasterDataEnum.RELIGION);
	};

	maritalStatus = (pageConfig: ICommonFilters, search: string) => {
		return this.autocompleteService.getMasterType(MasterDataEnum.MARITAL_STATUS);
	};

	ethnicity = (pageConfig: ICommonFilters, search: string) => {
		const ethnicityId = this.basicDetailFormGroup.controls.ethnicityId.value;
		pageConfig.q.selectedIdOnTop = ethnicityId ? [ethnicityId] : [];
		return this.autocompleteService.getMasterType(MasterDataEnum.ETHNICITY);
	};

	doctorList = (pageConfig: ICommonFilters, search: string) => {
		if (!search && !this.basicDetailFormGroup.controls.doctor.value) {
			return EMPTY;
		}
		const doctorId = this.basicDetailFormGroup.controls.doctor.value;
		pageConfig.q.selectedIdOnTop = doctorId ? [doctorId] : [];
		pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };
		return this.staffWrapperService.getAllDoctorListForAutocomplete(this.organizationId, pageConfig);
	};

	employeePosition = (pageConfig: ICommonFilters, search: string) => {
		const employeePosition = this.basicDetailFormGroup.controls.employeePosition.value;
		pageConfig.q.selectedIdOnTop = employeePosition ? [employeePosition] : [];
		pageConfig.q.searches = { employeePosition: search };
		return this.patientWrapperService.getEmployeePosition(this.organizationId, pageConfig);
	};

	branchEmployee = (pageConfig: ICommonFilters, search: string) => {
		const branchEmployee = this.basicDetailFormGroup.controls.branchEmployee.value;
		pageConfig.q.selectedIdOnTop = branchEmployee ? [branchEmployee] : [];
		pageConfig.q.searches = { branchEmployee: search };
		return this.patientWrapperService.getBranchEmployee(this.organizationId, pageConfig);
	};
 typeOfEmployees = (pageConfig: ICommonFilters, search: string) => {
		return this.autocompleteService.getMasterType(MasterDataEnum.TYPES_OF_EMPLOYEES)
	};



	ngOnInit() {
		this.currentNIDCardData = this.nidCardReaderService.getCurrentCardData() || null;
		this.initializeForm();
		this.getMsoType();
		this.setFormValidations();
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes["organizationId"]?.currentValue) {
			this.isResetDoctor = !this.isResetDoctor;
		}
	}

	initializeForm() {
		this.basicDetailFormGroup = this.fb.group(new PatientForm());
		this.setAgeConfig();

		if (this.patientDetails?.patientId) {
			this.basicDetailFormGroup.patchValue(PatientFormModel.mapFromViewModel(this.patientDetails));
			if (this.basicDetailFormGroup.controls.dateOfBirth.value) {
				// if (this.basicDetailFormGroup.controls.isDOBUnknown.value) {
				// 	const { year } = getDateDiff(
				// 		this.basicDetailFormGroup.controls.dateOfBirth.value as string,
				// 		DATE_PAYLOAD_FORMAT
				// 	);
				// 	this.basicDetailFormGroup.controls.age.setValue(String(year));
				// } else {
				getAgeFromDate(this.basicDetailFormGroup.controls.age, this.basicDetailFormGroup.controls.dateOfBirth.value as string, DATE_PAYLOAD_FORMAT);
				// }
			}
      if(this.basicDetailFormGroup.controls.nationalityValue.getRawValue()){
        this.setFieldVisibleOnNonthaiSelection(this.basicDetailFormGroup.controls.nationalityValue.getRawValue() as string);
      }
			this.previousCitizenId = this.basicDetailFormGroup.controls.citizenCardNo.value as string;
			this.previousPassportId = this.basicDetailFormGroup.controls.passportNo.value as string;
			this.previousNonThaiId = this.basicDetailFormGroup.controls.nonThaiIdentificationNo.value as string;
			this.previousEmployeeId = this.basicDetailFormGroup.controls.employeeId.value as string;
			this.onFirstNameBlur(false);
			this.isEditDoctor = !this.isEditDoctor;

			// if (this.currentNIDCardData && this.checkNIDCardDataWithPatient()) {
			// 	this.openCardReaderMergeDataDialog();
			// }
		} else if (!this.patientDetails?.patientId && this.currentNIDCardData) {
			this.patchPatientInformationFromNIDCardData();
		}
	}

	checkNIDCardDataWithPatient() {
		const { firstName_th, lastName_th, citizenId, dob } = this.patientDetails as PatientViewModel;
		if (this.currentNIDCardData?.firstName_th !== firstName_th || this.currentNIDCardData?.lastName_th !== lastName_th || formatDate(this.currentNIDCardData?.dateOfBirth as string, DATE_PAYLOAD_FORMAT) !== dob || this.currentNIDCardData?.citizenCardNo !== citizenId) return true;
		return false;
	}

	setFormValidations() {
		this.updateCitizenPassportValidations(this.basicDetailFormGroup.controls.passportNo, this.basicDetailFormGroup.controls.citizenCardNo, this.basicDetailFormGroup.controls.nonThaiIdentificationNo);
		if (this.patientDetails?.patientStatus == PatientStatusEnum.DECEASED) {
			this.basicDetailFormGroup.disable();
			this.basicDetailFormGroup.controls.patientStatusId.enable();
		}
	}

	patchPatientInformationFromNIDCardData() {
		this.basicDetailFormGroup.patchValue({
			firstName: this.currentNIDCardData?.firstName,
			middleName: this.currentNIDCardData?.middleName,
			lastName: this.currentNIDCardData?.lastName,
			firstName_th: this.currentNIDCardData?.firstName_th,
			lastName_th: this.currentNIDCardData?.lastName_th,
			middleName_th: this.currentNIDCardData?.middleName_th,
			dateOfBirth: this.currentNIDCardData?.dateOfBirth,
			citizenCardNo: this.currentNIDCardData?.citizenCardNo
		});
		getAgeFromDate(this.basicDetailFormGroup.controls.age, this.basicDetailFormGroup.controls.dateOfBirth.value as string, DATE_PAYLOAD_FORMAT);
		if (this.currentNIDCardData?.base64) {
			const blob = base64ToBlob(this.currentNIDCardData?.base64 as string);
			var formData = new FormData();
			formData.append("file", blob, "patientProfile.jpg");
			this.patientWrapperService
				.uploadProfilePic(formData)
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: response => {
						if (response) {
							this.basicDetailFormGroup.controls.logoDocIdUlid.patchValue({
								idUlid: response.idUlid, path: response.path
							} as IAttachment);
							this.editProfilePic = !this.editProfilePic;
						}
					}
				});
		}
	}

	getMsoType() {
		const status: string[] = [PatientStatusEnum.ALIVE];
		if (this.patientDetails?.patientId) status.push(PatientStatusEnum.DECEASED);
		const obs$ = [this.masterDataService.getMasterTypes(MasterDataEnum.PATIENT_STATUS, status), this.masterDataService.getMasterTypes(MasterDataEnum.GENDER)];

		this.isLoading = true;

		forkJoin(obs$)
			.pipe(this.pickFirstOrUntil(), finalize(() => {
				this.isLoading = false;
			}))
			.subscribe({
				next: response => {
					this.patientStatusTypes = response[0].items.map(type => getRadioButtonInfoFromMasterData(type));
					this.radioSexTypes = response[1].items.map(type => getRadioButtonInfoFromMasterData(type));
					const gender = this.radioSexTypes.find(item => item.label === this.currentNIDCardData?.gender);
					this.setDefaultData();
					if (gender) {
						this.basicDetailFormGroup.controls.sexId.patchValue(gender.value);
						this.radioSexTypes = this.radioSexTypes.map(item => ({ ...item, checked: item.label === gender.label }));
					} else if (!this.patientDetails?.patientId) {
						this.setDefaultValue = true;
					}
				}, error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	setDefaultData() {
		this.basicDetailFormGroup.controls.patientStatusId.setValue(this.basicDetailFormGroup.controls.patientStatusId.value ?? this.patientStatusTypes[0].value);
    const statusId = this.basicDetailFormGroup.controls.patientStatusId.value ?? this.patientStatusTypes[0]?.id;
    this.checkPatientStatus(statusId!);    
    const defaultGenderValue = this.radioSexTypes.find(i => i.label === (
      this.currentNIDCardData?.gender ?? 
      this.basicDetailFormGroup.controls.gender.value ?? 
      GenderEnum.UNKNOWN
    ))?.value;
		this.basicDetailFormGroup.controls.sexId.setValue(defaultGenderValue);
		const personGenderId = this.basicDetailFormGroup.controls.sexId.value
		const gender = this.radioSexTypes.find(gender => personGenderId ? gender.label === this.basicDetailFormGroup.controls.gender.value : gender.label === GenderEnum.UNKNOWN);
		this.basicDetailFormGroup.controls.sexId.setValue(gender?.value);
	}

	onCitizenIdSelection(data: any) {
		if (data) {
			this.basicDetailFormGroup.controls.citizenCardNo.patchValue(data.value);
			this.onCitizenIdPassportNonThaiIdBlur("citizen");
		} else {
			this.duplicateCitizen = [];
		}
	}

	onPassportSelection(data: any) {
		if (data) {
			this.basicDetailFormGroup.controls.passportNo.patchValue(data.value);
			this.onCitizenIdPassportNonThaiIdBlur("passport");
		} else {
			this.duplicatePassport = [];
		}
	}

	onNonThaiSelection(data: any) {
		if (data) {
			this.basicDetailFormGroup.controls.nonThaiIdentificationNo.patchValue(data.value);
			this.onCitizenIdPassportNonThaiIdBlur("nonThaiId");
		} else {
			this.duplicateNonThaiId = [];
		}
	}

	onIdentificationTextChange(controlType: string) {
		if (controlType === "citizen") {
			this.duplicateCitizen = [];
			if (!this.basicDetailFormGroup.controls.citizenCardNo.invalid) {
				this.onCitizenIdPassportNonThaiIdBlur(controlType);
			}
		} else if (controlType === "passport") {
			this.duplicatePassport = [];
			if (!this.basicDetailFormGroup.controls.passportNo.invalid) {
				this.onCitizenIdPassportNonThaiIdBlur(controlType);
			}
		} else if (controlType === "nonThaiId") {
			this.duplicateNonThaiId = [];
			if (!this.basicDetailFormGroup.controls.nonThaiIdentificationNo.invalid) {
				this.onCitizenIdPassportNonThaiIdBlur(controlType);
			}
		}
	}

	onCitizenIdPassportNonThaiIdBlur(controlType: string) {
		const passportCtrl = this.basicDetailFormGroup.controls.passportNo;
		const citizenCtrl = this.basicDetailFormGroup.controls.citizenCardNo;
		const nonThaiIdCtrl = this.basicDetailFormGroup.controls.nonThaiIdentificationNo;
		if (controlType === "citizen" && citizenCtrl.valid) {
			if (this.previousCitizenId === citizenCtrl.value) return;
			this.citizenPassportValidation(citizenCtrl.value as string, null, null);
		} else if (controlType === "passport") {
			if (this.previousPassportId === passportCtrl.value) return;
			this.citizenPassportValidation(null, passportCtrl.value as string, null);
		} else if (controlType === "nonThaiId") {
			if (this.previousNonThaiId === nonThaiIdCtrl.value) return;
			this.citizenPassportValidation(null, null, nonThaiIdCtrl.value as string);
		}
		this.updateCitizenPassportValidations(passportCtrl, citizenCtrl, nonThaiIdCtrl);
	}

	updateCitizenPassportValidations(passportCtrl: FormControl, citizenCtrl: FormControl, nonThaiIdCtrl: FormControl) {
		const passportCtrlValidations = [Validators.required, Validators.pattern(ALPHA_NUMERIC_REGEXP)];
		const citizenCtrlValidations = [Validators.required, Validators.pattern(NUMBER_REGEXP)];
		const nonThaiIdCtrlValidations = [Validators.required];
		if (!(passportCtrl.value as string) && !(citizenCtrl.value as string) && !(nonThaiIdCtrl.value as string)) {
			passportCtrl.addValidators(passportCtrlValidations);
			citizenCtrl.addValidators(citizenCtrlValidations);
			nonThaiIdCtrl.addValidators(nonThaiIdCtrlValidations);
		} else if (citizenCtrl.value as string) {
			citizenCtrl.addValidators(citizenCtrlValidations);
			passportCtrl.removeValidators(passportCtrlValidations);
			nonThaiIdCtrl.removeValidators(nonThaiIdCtrlValidations);
		} else if (passportCtrl.value as string) {
			passportCtrl.addValidators(passportCtrlValidations);
			citizenCtrl.removeValidators(citizenCtrlValidations);
			nonThaiIdCtrl.removeValidators(nonThaiIdCtrlValidations);
		} else if (nonThaiIdCtrl.value as string) {
			nonThaiIdCtrl.addValidators(nonThaiIdCtrlValidations);
			citizenCtrl.removeValidators(citizenCtrlValidations);
			passportCtrl.removeValidators(passportCtrlValidations);
		}
		this.thaiIdPassportCitizenIdValidator = {
			passport: passportCtrl.hasValidator(Validators.required),
			citizenId: citizenCtrl.hasValidator(Validators.required),
			thaiId: nonThaiIdCtrl.hasValidator(Validators.required)
		};
		citizenCtrl.updateValueAndValidity();
		passportCtrl.updateValueAndValidity();
		nonThaiIdCtrl.updateValueAndValidity();
		this.cd.detectChanges();
	}

	citizenPassportValidation(citizenId: string | null, passportNumber: string | null, nonThaiId: string | null) {
		if (this.pageConfig?.q?.filters) {
			if (citizenId || passportNumber || nonThaiId) {
				this.pageConfig.q.filters = {
					citizenId: citizenId || undefined, passport: passportNumber || undefined, nonThaiId: nonThaiId || undefined
				};
				this.duplicateChecking.emit({ isChecking: true });
				this.patientWrapperService
					.checkPatientDuplicates(this.organizationId, this.pageConfig)
					.pipe(this.pickFirstOrUntil(), finalize(() => {
						this.duplicateChecking.emit({ isChecking: false });
					}))
					.subscribe({
						next: response => {
							const minifiedData = response.map(item => Person.mapFromMinifiedPatientDetails(item));
							if (citizenId) {
								this.duplicateCitizen = minifiedData;
							} else if (passportNumber) {
								this.duplicatePassport = minifiedData;
							} else {
								this.duplicateNonThaiId = minifiedData;
							}
						}, error: error => {
							this.utilityService.displayErrorSnackbar(error);
						}
					});
			}
		}
	}

	setAgeConfig() {
		const ageConfig = getDefaultAgeConfig(this.translocoService);
		ageConfig.setStartDate = true;
		this.ageConfig = ageConfig;
	}

	setAge(dob: Moment) {
		getAgeFromDate(this.basicDetailFormGroup.controls.age, dob);
		this.setValidationForBirthTime(dob.format());
		this.checkForDuplicatePatient();
	}

	onBirthDateClear() {
		this.basicDetailFormGroup.controls.age.reset();
		this.basicDetailFormGroup.controls.timeOfBirth.reset("00:00");
		this.basicDetailFormGroup.controls.timeOfBirth.removeValidators(Validators.required);
		this.isBornToday = false;
	}

	setValidationForBirthTime(date: string | null) {
		const currentDate = formatDate(this.todayDate, DAYJS_DATE_FORMAT);
		const selectedDate = formatDate(date as string, DAYJS_DATE_FORMAT);
		this.isBornToday = isSame(currentDate, selectedDate);
		if (this.isBornToday) this.basicDetailFormGroup.controls.timeOfBirth.setValidators(Validators.required); else this.basicDetailFormGroup.controls.timeOfBirth.removeValidators(Validators.required);
		this.basicDetailFormGroup.controls.timeOfBirth.updateValueAndValidity();
		this.cd.detectChanges();
	}

	setBirthDate(date: string | null) {
		let formattedDate;
		if (date) {
			formattedDate = formatLocalDate(new Date(date), DATE_PAYLOAD_FORMAT);
		}

		this.basicDetailFormGroup.patchValue({ dateOfBirth: formattedDate });
		this.setValidationForBirthTime(date);
	}

	onNationalityChange(nationality: Array<AutoCompleteOption<any>> | AutoCompleteOption<any> | any) { 
    const nationalityValueString = nationality?.value ?? "";
    this.setFieldVisibleOnNonthaiSelection(nationalityValueString);   
		if (!Array.isArray(nationality)) {
			this.basicDetailFormGroup.controls.nationalityValue.patchValue(nationality?.value as string);
		}
	}

  setFieldVisibleOnNonthaiSelection(selectedNationality:string){
    if(selectedNationality && !selectedNationality.includes(this.nationalityEnum.THAI.toUpperCase())){
      this.isNonThaiPatient = true;
    }else{
      this.isNonThaiPatient = false;     
      this.basicDetailFormGroup.controls.employerInformation.reset();
      this.basicDetailFormGroup.controls.typesOfEmployers.reset();
      this.basicDetailFormGroup.controls.registeredUnit.reset();
      this.basicDetailFormGroup.updateValueAndValidity();
    }
  }

	setInitials(initials: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>, isThai: boolean = true) {
		if (!initials) {
			this.basicDetailFormGroup.controls.initialsId.reset();
			this.basicDetailFormGroup.controls.initialLabel.reset();
			this.basicDetailFormGroup.controls.initialsThaiId.reset();
			return;
		}
		if (!Array.isArray(initials) && initials?.id) {
			if (isThai) {
				this.basicDetailFormGroup.controls.initialsId.patchValue(initials.id as number);
				this.basicDetailFormGroup.controls.initialsId.updateValueAndValidity();
			} else {
				this.basicDetailFormGroup.controls.initialsThaiId.patchValue(initials.id as number);
				this.basicDetailFormGroup.controls.initialsThaiId.updateValueAndValidity();
			}
			this.basicDetailFormGroup.controls.initialLabel.patchValue(initials.data?.label as string);
			this.setPersonGender(initials);
		}
	}

	setPersonGender(initials: AutoCompleteOption<any>) {
		if (this.basicDetailFormGroup.controls.initialsId.value || this.basicDetailFormGroup.controls.initialsThaiId.value) {
			const personGenderId: number = initials.data?.personTitleSexId;
			const gender = this.radioSexTypes.find(gender => personGenderId ? gender.label === this.titleGenderMapper[personGenderId] : gender.label === GenderEnum.UNKNOWN);
			this.basicDetailFormGroup.controls.sexId.setValue(gender?.value);
		}
	}

	setCountryCodeForMobileNumber(selectedCountry: Country) {
		this.basicDetailFormGroup.controls.personalMobileNumber.patchValue({ countryCode: selectedCountry.dialCode });
	}

	onPatientStatusChange(id: number) {
		const status = this.patientStatusTypes.find(item => item.value === id);
		this.basicDetailFormGroup.controls.patientStatusValue.patchValue(status?.label as string);
		this.basicDetailFormGroup.patchValue({
			dateOfDeath: null, doctor: null, note: null, timeOfDeath: "00:00"
		});
	}

	onBirthdayStatusChanged(isBirthdayUnknown: boolean) {
		this.basicDetailFormGroup.controls.age.reset();
		this.basicDetailFormGroup.controls.dateOfBirth.reset();
		if (isBirthdayUnknown) {
			this.basicDetailFormGroup.controls.dateOfBirth.disable();
			this.basicDetailFormGroup.controls.age.enable();
			this.basicDetailFormGroup.controls.dateOfBirth.setValue(null);
			this.basicDetailFormGroup.controls.timeOfBirth.setValue("00:00");
		} else {
			this.basicDetailFormGroup.controls.dateOfBirth.enable();
			this.basicDetailFormGroup.controls.age.disable();
		}
	}

	onEmployeeIdBlur() {
		const employeeId = this.basicDetailFormGroup.controls.employeeId.value as string;
		if (this.previousEmployeeId === employeeId) return;
		this.duplicateEmployeeId = [];
		this.pageConfig.q.filters = {
			employeeId: this.basicDetailFormGroup.controls.employeeId.value as string
		};

		this.patientWrapperService
			.checkPatientDuplicates(this.organizationId, this.pageConfig)
			.pipe(this.pickUntil())
			.subscribe({
				next: response => {
					this.duplicateEmployeeId = response.map(item => Person.mapFromMinifiedPatientDetails(item));
				}
			});
	}

	checkForDuplicatePatient() {
		if ((this.hasNameAdded() || this.hasThaiNameAdded()) && this.basicDetailFormGroup.controls.dateOfBirth.value) {
			this.duplicatePatient = [];
			this.pageConfig.q.filters = {
				firstName: this.basicDetailFormGroup.controls.firstName.value,
				lastName: this.basicDetailFormGroup.controls.lastName.value,
				firstName_th: this.basicDetailFormGroup.controls.firstName_th.value,
				lastName_th: this.basicDetailFormGroup.controls.lastName_th.value,
				dob: formatDate(this.basicDetailFormGroup.controls.dateOfBirth.value)
			};

			this.patientWrapperService
				.checkPatientDuplicates(this.organizationId, this.pageConfig)
				.pipe(this.pickUntil())
				.subscribe({
					next: response => {
						this.duplicatePatient = response.map(item => Person.mapFromMinifiedPatientDetails(item));
					}
				});
		}
	}

	openPatientProfileSyncDialog() {
		this.matDialog
			.open(PatientProfileSyncDialogComponent, {
				autoFocus: false, width: DIALOG_WIDTH, data: {
					patientDetails: this.patientDetails
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
				}
			});
	}

	syncEmployeeData() {
		const basicData = this.basicDetailFormGroup.getRawValue();

		if (!basicData.citizenCardNo || basicData.citizenCardNo.length !== 13) {
			return this.utilityService.displayErrorSnackbar("Please enter valid citizen id");
		}

		this.isSyncMEAData = true;
		this.meaWrapperService.getEmployeeDataByCitizenId(basicData.citizenCardNo).pipe(this.pickFirstOrUntil(), finalize(() => (this.isSyncMEAData = false))).subscribe({
			next: response => {
				console.log("response", response);
				const form = PatientFormModel.mapFromPerson(response.data.person);
				this.basicDetailFormGroup.patchValue(form);

				this.radioSexTypes = this.radioSexTypes.map(item => ({ ...item, checked: item.value === form.sexId }));

				const payments = response.data.benefits.map((benefit: MEABenefits) => {
					const payment = new PatientMedBenefitFormModel();
					payment.paymentTypeId = benefit.payment_method_id;
					payment.isActive = true;
					payment.paymentTypeValue = "Corporate Company Contract";
					payment.orgPaymentMethodIdUlid = benefit.org_payment_method_uuid;
					payment.paymentTypeFormGroup = {
						companyId: "MEA",
						companyPlanId: benefit.mas_plan_id,
						companyName: "การไฟฟ้านครหลวง",
						companyPlanName: benefit.type,
						validityStartDate: benefit.start_date,
						validityEndDate: benefit.end_date,
						employeeId: benefit.employee_id
					};
					return payment;
				});

				this.updateMEAPayerType.emit(payments);
				this.utilityService.showSnackBarCloseLabel("Employee data synced successfully");
			}, error: error => {
				console.log(error);
				this.utilityService.displayErrorSnackbar(error);
			}
		});
	}

	openCardReaderMergeDataDialog() {
		const data = [this.currentNIDCardData, CardReaderDecodedDataViewModel.mapFromPatientViewModel(this.patientDetails as PatientViewModel)];
		this.matDialog
			.open(CardReaderPatientMergeDialogComponent, {
				autoFocus: false,
				width: MODAL_WIDTH_FULL,
				height: MODAL_HEIGHT_FULL,
				panelClass: "full-screen-detail-dialog-wrapper",
				data: {
					patientData: data
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: { isDiscard: boolean; updatedData: CardReaderDecodedDataViewModel }) => {
					if (response) {
						if (response.isDiscard) {
							this.router.navigate(["..", "..", "patients"], {
								relativeTo: this.activatedRoute
							});
						} else if (!response.isDiscard && response.updatedData) {
							this.basicDetailFormGroup.patchValue(response.updatedData as any);
						} else if (!response.isDiscard && !response.updatedData) this.nidCardReaderService.close();
					}
				}
			});
	}

	private hasThaiNameAdded() {
		return (this.basicDetailFormGroup.controls.firstName_th.value && this.basicDetailFormGroup.controls.lastName_th.value);
	}

	private hasNameAdded() {
		return this.basicDetailFormGroup.controls.firstName.value && this.basicDetailFormGroup.controls.lastName.value;
	}

	onFirstNameBlur(checkDuplicate = true) {
		checkForFirstNameRequiredValidation(this.basicDetailFormGroup.controls.firstName, this.basicDetailFormGroup.controls.firstName_th);
		if (checkDuplicate) {
			this.checkForDuplicatePatient();
		}
	}

	public unknownAgeChange(event: any) {
		const year = event;

		if (isNullOrUndefined(year)) {
			return;
		}

		let dateOfBirth: Moment | null = moment().subtract((year as number) || 0, "year");
		dateOfBirth = dateOfBirth.set("month", 0);
		dateOfBirth = dateOfBirth.set("date", 1);

		this.basicDetailFormGroup.controls.dateOfBirth.setValue(dateOfBirth.format("YYYY-MM-DD"));
	}

	public isDisabledSyncEmployee() {
		// return this.basicDetailFormGroup.getRawValue()?.citizenCardNo?.length < 13;
		// return with null check
		return _.get(this.basicDetailFormGroup.getRawValue(), "citizenCardNo.length", 0) < 13;
	}
  checkPatientStatus(statusId: number): boolean {
    const status = this.patientStatusTypes.find(type => type.value === statusId);

    if (status) {
        if (status.label === "Alive") {
            this.isAlivePatient = true; 
            this.isAlive.emit(true);
        } else {
            this.isAlivePatient = false;
            this.isAlive.emit(false);
        }
    } 
    return this.isAlivePatient;
}




}
